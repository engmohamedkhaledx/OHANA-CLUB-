import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";

const allowedRoles = new Set(["super_admin", "admin", "recruitment_admin"]);

export async function requireRecruitmentSyncAdmin(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return { response: NextResponse.json({ error: "Cross-origin requests are not allowed." }, { status: 403 }) };
  }

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError) {
    console.error("Could not authenticate recruitment sync admin:", authError);
    return { response: NextResponse.json({ error: "Could not verify your account." }, { status: 500 }) };
  }
  if (!user) {
    return { response: NextResponse.json({ error: "You must be signed in as an admin." }, { status: 401 }) };
  }

  const { data: admin, error: adminError } = await supabase
    .from("admin_profiles")
    .select("role,active")
    .eq("id", user.id)
    .maybeSingle();
  if (adminError) {
    console.error("Could not verify recruitment sync admin role:", adminError);
    return { response: NextResponse.json({ error: "Could not verify your account permissions." }, { status: 500 }) };
  }
  if (!admin?.active || !allowedRoles.has(admin.role)) {
    return { response: NextResponse.json({ error: "You are not allowed to manage recruitment sync." }, { status: 403 }) };
  }

  return { response: null };
}
