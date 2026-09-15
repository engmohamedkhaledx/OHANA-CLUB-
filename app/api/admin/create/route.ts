import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";
import { createClient } from "@/lib/supabase-server";

export async function POST(request: Request) {
  try {
    // 1. Get the currently logged-in user
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Check the current user's admin profile
    const { data: currentAdmin, error: adminError } =
      await supabase
        .from("admin_profiles")
        .select("role, active")
        .eq("id", user.id)
        .single();

    if (adminError || !currentAdmin) {
      return NextResponse.json(
        { error: "Admin profile not found." },
        { status: 403 }
      );
    }

    // 3. Only Super Admin can create admin accounts
    if (
      !currentAdmin.active ||
      currentAdmin.role !== "super_admin"
    ) {
      return NextResponse.json(
        {
          error:
            "Only super admins can create admin accounts.",
        },
        { status: 403 }
      );
    }

    // 4. Read request body
    const body = await request.json();

    const {
      full_name,
      email,
      password,
      role,
    } = body;

    // 5. Validate required fields
    if (
      !full_name ||
      !email ||
      !password ||
      !role
    ) {
      return NextResponse.json(
        {
          error:
            "Full name, email, password and role are required.",
        },
        { status: 400 }
      );
    }

    // 6. Validate role
    const allowedRoles = [
      "super_admin",
      "admin",
      "recruitment_admin",
    ];

    if (!allowedRoles.includes(role)) {
      return NextResponse.json(
        { error: "Invalid role." },
        { status: 400 }
      );
    }

    // 7. Create Auth user using the Service Role key
    const adminClient = createAdminClient();

    const {
      data: createdUser,
      error: createUserError,
    } =
      await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

    if (
      createUserError ||
      !createdUser.user
    ) {
      return NextResponse.json(
        {
          error:
            createUserError?.message ||
            "Failed to create user.",
        },
        { status: 400 }
      );
    }

    // 8. Create admin profile
    const { error: profileError } =
      await adminClient
        .from("admin_profiles")
        .insert({
          id: createdUser.user.id,
          full_name,
          role,
          active: true,
        });

    // 9. Roll back Auth user if profile creation fails
    if (profileError) {
      await adminClient.auth.admin.deleteUser(
        createdUser.user.id
      );

      return NextResponse.json(
        {
          error: profileError.message,
        },
        { status: 400 }
      );
    }

    // 10. Success
    return NextResponse.json({
      success: true,
      message: "Admin account created successfully.",
    });
  } catch (error) {
    console.error("Create admin error:", error);

    return NextResponse.json(
      {
        error: "Internal server error.",
      },
      { status: 500 }
    );
  }
}