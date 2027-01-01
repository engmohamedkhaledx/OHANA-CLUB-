import { NextResponse } from "next/server";
import {
  getRecruitmentSyncSummary,
  retryRecruitmentSyncBatch,
} from "@/lib/recruitment-sync";
import { requireRecruitmentSyncAdmin } from "@/lib/recruitment-sync-admin";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const access = await requireRecruitmentSyncAdmin(request);
  if (access.response) return access.response;

  try {
    return NextResponse.json(await getRecruitmentSyncSummary());
  } catch (error) {
    console.error("Could not retrieve recruitment sync status:", error);
    return NextResponse.json({ error: "Could not load recruitment sync status." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const access = await requireRecruitmentSyncAdmin(request);
  if (access.response) return access.response;

  try {
    return NextResponse.json(await retryRecruitmentSyncBatch());
  } catch (error) {
    console.error("Could not retry recruitment syncs:", error);
    return NextResponse.json({ error: "Could not retry recruitment syncs." }, { status: 500 });
  }
}
