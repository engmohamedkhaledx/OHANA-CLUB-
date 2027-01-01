"use client";

import { useCallback, useEffect, useState } from "react";

type SyncSummary = {
  pending: number;
  failed: number;
  recentFailures: {
    source_application_id: string;
    last_error: string | null;
    last_attempt_at: string | null;
  }[];
};

export default function RecruitmentSyncPanel() {
  const [summary, setSummary] = useState<SyncSummary | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const refresh = useCallback(async () => {
    const response = await fetch("/api/admin/recruitment-sync", { cache: "no-store" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not load sync status.");
    setSummary(result as SyncSummary);
  }, []);

  useEffect(() => {
    void refresh().catch((loadError: unknown) => {
      setError(loadError instanceof Error ? loadError.message : "Could not load sync status.");
    });
  }, [refresh]);

  const retry = async () => {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/recruitment-sync", { method: "POST" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not retry syncs.");
      setMessage(`Retried ${result.attempted} application(s): ${result.synced} synced, ${result.failed} failed, ${result.inProgress} still processing.`);
      await refresh();
    } catch (retryError) {
      setError(retryError instanceof Error ? retryError.message : "Could not retry syncs.");
    } finally {
      setBusy(false);
    }
  };

  const recentFailures = summary?.recentFailures ?? [];

  return (
    <section className="card mt-6 p-5" aria-labelledby="recruitment-sync-heading">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 id="recruitment-sync-heading" className="font-bold">Tracker synchronization</h2>
          <p className="mt-1 text-sm text-white/50">
            {summary
              ? `${summary.pending} pending · ${summary.failed} failed`
              : "Loading synchronization status…"}
          </p>
        </div>
        <button
          type="button"
          onClick={retry}
          disabled={busy || !summary || summary.pending + summary.failed === 0}
          className="rounded-full border border-white/15 px-4 py-2 text-sm font-bold transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {busy ? "Retrying…" : "Retry queued syncs"}
        </button>
      </div>
      {recentFailures.length > 0 && (
        <ul className="mt-3 grid gap-2 text-xs text-amber-300">
          {recentFailures.map((failure) => (
            <li key={failure.source_application_id}>
              {failure.source_application_id}
              {failure.last_attempt_at
                ? ` · ${new Date(failure.last_attempt_at).toLocaleString()}`
                : ""}
              {failure.last_error ? ` · ${failure.last_error}` : ""}
            </li>
          ))}
        </ul>
      )}
      {error && <p role="alert" className="mt-3 text-sm text-red-400">{error}</p>}
      {message && <p role="status" className="mt-3 text-sm text-green-400">{message}</p>}
    </section>
  );
}
