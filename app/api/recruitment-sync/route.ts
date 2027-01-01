import { NextResponse } from "next/server";
import { dispatchRecruitmentApplication } from "@/lib/recruitment-sync";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return NextResponse.json({ error: "Cross-origin requests are not allowed." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Enter a valid application ID." }, { status: 400 });
  }
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    typeof (body as Record<string, unknown>).source_application_id !== "string" ||
    !(body as Record<string, string>).source_application_id.trim() ||
    (body as Record<string, string>).source_application_id.length > 256
  ) {
    return NextResponse.json({ error: "Enter a valid application ID." }, { status: 400 });
  }

  const result = await dispatchRecruitmentApplication(
    (body as Record<string, string>).source_application_id,
  );
  if (result.status === "failed") {
    return NextResponse.json({ error: result.error }, { status: 502 });
  }
  return NextResponse.json(
    {
      status: result.status,
      duplicate: result.status === "synced" ? result.duplicate ?? false : false,
    },
    { status: result.status === "in_progress" ? 202 : 200 },
  );
}
