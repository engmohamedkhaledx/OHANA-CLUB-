import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";

const allowedRoles = new Set([
  "super_admin",
  "admin",
  "recruitment_admin",
]);

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "You must be signed in as an admin." },
      { status: 401 }
    );
  }

  const { data: admin, error: adminError } = await supabase
    .from("admin_profiles")
    .select("role, active")
    .eq("id", user.id)
    .single();

  if (
    adminError ||
    !admin?.active ||
    !allowedRoles.has(admin.role)
  ) {
    return NextResponse.json(
      { error: "You are not allowed to delete applications." },
      { status: 403 }
    );
  }

  const { id } = await params;

  if (!id) {
    return NextResponse.json(
      { error: "Application id is required." },
      { status: 400 }
    );
  }

  const { error: deleteError } = await createAdminClient()
    .from("recruitment_applications")
    .delete()
    .eq("id", id);

  if (deleteError) {
    if (
      deleteError.code === "P0001" &&
      deleteError.message === "recruitment_sync_pending"
    ) {
      return NextResponse.json(
        {
          error:
            "This application is still waiting to sync to the Tracker. Retry synchronization before deleting it.",
        },
        { status: 409 }
      );
    }

    console.error("Failed to delete application:", deleteError);
    return NextResponse.json(
      { error: "Failed to delete application." },
      { status: 500 }
    );
  }

  return new NextResponse(null, { status: 204 });
}
