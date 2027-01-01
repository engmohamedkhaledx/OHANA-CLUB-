import "server-only";

import { randomUUID } from "node:crypto";
import { createAdminClient } from "@/lib/supabase-admin";

type ClaimedOutboxRecord = {
  source_application_id: string;
  applicant_payload: Record<string, unknown>;
  attempt_count: number;
  claim_token: string;
};

export type DispatchResult =
  | { status: "synced"; duplicate?: boolean }
  | { status: "in_progress" }
  | { status: "failed"; error: string };

type ClaimResult = { records: ClaimedOutboxRecord[]; error?: string };

async function claimRecruitmentSyncRecords(
  sourceApplicationId: string | null,
  limit: number,
): Promise<ClaimResult> {
  const { data, error } = await createAdminClient().rpc(
    "claim_recruitment_sync_batch",
    {
      p_claim_token: randomUUID(),
      p_source_application_id: sourceApplicationId,
      p_limit: limit,
    },
  );
  if (error) {
    console.error("Failed to claim recruitment sync outbox rows:", error);
    return { records: [], error: "Could not claim queued syncs." };
  }
  return { records: (data ?? []) as ClaimedOutboxRecord[] };
}

async function finishOutboxClaim(
  record: ClaimedOutboxRecord,
  status: "failed" | "synced",
  lastError: string | null,
): Promise<"saved" | "stale" | "error"> {
  const update: Record<string, unknown> = {
    status,
    claim_token: null,
    lease_expires_at: null,
    last_error: lastError,
  };
  if (status === "synced") {
    update.synced_at = new Date().toISOString();
    update.applicant_payload = null;
  }

  const { data, error } = await createAdminClient()
    .from("recruitment_sync_outbox")
    .update(update)
    .eq("source_application_id", record.source_application_id)
    .eq("claim_token", record.claim_token)
    .in("status", ["pending", "failed"])
    .select("source_application_id")
    .maybeSingle();

  if (error) {
    console.error("Failed to finalize recruitment sync outbox claim:", error);
    return "error";
  }
  return data ? "saved" : "stale";
}

async function deliverClaimedApplication(
  record: ClaimedOutboxRecord,
): Promise<DispatchResult> {
  const attemptCount = record.attempt_count;
  const markFailed = async (message: string): Promise<DispatchResult> => {
    console.error("Recruitment application sync failed:", message);
    const saved = await finishOutboxClaim(record, "failed", message.slice(0, 500));
    if (saved === "error") {
      return { status: "failed", error: "Sync failed and its failure could not be saved." };
    }
    if (saved === "stale") return { status: "in_progress" };
    return { status: "failed", error: message };
  };

  const receiverUrl = process.env.OHANA_TRACKER_SYNC_URL;
  const syncSecret = process.env.OHANA_TRACKER_SYNC_SECRET;
  if (!receiverUrl || !syncSecret || syncSecret.length < 32) {
    return markFailed("Recruitment sync configuration is missing or invalid.");
  }
  if (!record.applicant_payload) {
    return markFailed("The queued application payload is missing.");
  }

  let url: URL;
  try {
    url = new URL(receiverUrl);
  } catch {
    return markFailed("The configured tracker receiver URL is invalid.");
  }
  if (process.env.NODE_ENV === "production" && url.protocol !== "https:") {
    return markFailed("The tracker receiver must use HTTPS in production.");
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        authorization: `Bearer ${syncSecret}`,
        "content-type": "application/json",
      },
      body: JSON.stringify(record.applicant_payload),
      signal: AbortSignal.timeout(6_000),
      cache: "no-store",
    });
  } catch (fetchError) {
    const message = fetchError instanceof Error ? fetchError.message : "Tracker request failed.";
    return markFailed(`Tracker request failed: ${message}`);
  }

  if (!response.ok) {
    const message = `Tracker receiver returned HTTP ${response.status}.`;
    return markFailed(message);
  }

  const saved = await finishOutboxClaim(record, "synced", null);
  if (saved === "error") {
    return { status: "failed", error: "Tracker accepted the application, but the queue acknowledgement failed." };
  }
  if (saved === "stale") return { status: "in_progress" };

  console.info("Recruitment application synchronized.", { attempt: attemptCount });
  return { status: "synced" };
}

export async function dispatchRecruitmentApplication(
  applicationId: string,
): Promise<DispatchResult> {
  const claim = await claimRecruitmentSyncRecords(applicationId, 1);
  if (claim.error) return { status: "failed", error: claim.error };
  if (claim.records[0]) return deliverClaimedApplication(claim.records[0]);

  const { data, error } = await createAdminClient()
    .from("recruitment_sync_outbox")
    .select("status")
    .eq("source_application_id", applicationId)
    .maybeSingle();
  if (error) {
    console.error("Failed to inspect recruitment sync state:", error);
    return { status: "failed", error: "Could not inspect the sync queue." };
  }
  if (!data) {
    return { status: "failed", error: "Application was not found in the sync queue." };
  }
  if (data.status === "synced") return { status: "synced", duplicate: true };
  return { status: "in_progress" };
}

export async function retryRecruitmentSyncBatch(): Promise<{
  attempted: number;
  synced: number;
  failed: number;
  inProgress: number;
}> {
  const claim = await claimRecruitmentSyncRecords(null, 10);
  if (claim.error) throw new Error(claim.error);

  const results = await Promise.all(claim.records.map(deliverClaimedApplication));
  const synced = results.filter((result) => result.status === "synced").length;
  const failed = results.filter((result) => result.status === "failed").length;
  const inProgress = results.filter((result) => result.status === "in_progress").length;

  return { attempted: results.length, synced, failed, inProgress };
}

export async function getRecruitmentSyncSummary() {
  const admin = createAdminClient();
  const [pendingResult, failedResult, recentFailuresResult] = await Promise.all([
    admin.from("recruitment_sync_outbox").select("source_application_id", { count: "exact", head: true }).eq("status", "pending"),
    admin.from("recruitment_sync_outbox").select("source_application_id", { count: "exact", head: true }).eq("status", "failed"),
    admin
      .from("recruitment_sync_outbox")
      .select("source_application_id,last_error,last_attempt_at")
      .eq("status", "failed")
      .order("last_attempt_at", { ascending: false })
      .limit(10),
  ]);
  if (pendingResult.error || failedResult.error || recentFailuresResult.error) {
    console.error("Failed to load recruitment sync status:", pendingResult.error ?? failedResult.error ?? recentFailuresResult.error);
    throw new Error("Could not load recruitment sync status.");
  }

  return {
    pending: pendingResult.count ?? 0,
    failed: failedResult.count ?? 0,
    recentFailures: recentFailuresResult.data ?? [],
  };
}
