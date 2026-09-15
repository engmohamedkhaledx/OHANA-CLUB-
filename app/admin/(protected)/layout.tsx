import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import Link from "next/link";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  Building2,
  Images,
  Trophy,
  Megaphone,
  FileText,
  Settings,
  LogOut,
} from "lucide-react";
import MobileAdminNav from "@/components/admin/mobile-admin-nav";

const nav = [
  ["Overview", "/admin", LayoutDashboard],
  ["Events", "/admin/events", CalendarDays],
  ["Board", "/admin/board", Users],
  ["Departments", "/admin/departments", Building2],
  ["Gallery", "/admin/gallery", Images],
  ["Achievements", "/admin/achievements", Trophy],
  ["Announcements", "/admin/announcements", Megaphone],
  ["Season Recap", "/admin/season-recap", FileText],
  ["Applications", "/admin/applications", FileText],
  ["Settings", "/admin/settings", Settings],
] as const;

type Role = "super_admin" | "admin" | "recruitment_admin";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const { data: admin, error } = await supabase
    .from("admin_profiles")
    .select("role, active")
    .eq("id", user.id)
    .single();

  if (error || !admin || !admin.active) {
    redirect("/admin/login");
  }

  const role = admin.role as Role;

  if (
    role !== "super_admin" &&
    role !== "admin" &&
    role !== "recruitment_admin"
  ) {
    redirect("/admin/login");
  }

  const visibleNav =
    role === "recruitment_admin"
      ? nav.filter(([label]) => label === "Applications")
      : role === "super_admin"
        ? [
            ...nav,
            ["Admin Management", "/admin/admins", Users] as const,
          ]
        : nav;

  return (
    <div className="min-h-screen bg-[#090909]">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-white/10 bg-[#070707] p-5 lg:block">
        <Link
          href={
            role === "recruitment_admin"
              ? "/admin/applications"
              : "/admin"
          }
        >
          <span className="text-2xl font-black">
            OHANA<span className="gold-text">.</span>
          </span>
        </Link>

        <nav className="mt-8 grid gap-1">
          {visibleNav.map(([label, href, Icon]) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-white/60 transition hover:bg-white/5 hover:text-white"
            >
              <Icon size={17} />
              {label}
            </Link>
          ))}
        </nav>

        <form
          action="/auth/signout"
          method="post"
          className="absolute bottom-5 left-5 right-5"
        >
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-white/50 transition hover:bg-white/5 hover:text-white"
          >
            <LogOut size={17} />
            Sign out
          </button>
        </form>
      </aside>

      {/* Mobile Navigation */}
      <MobileAdminNav role={role} />

      {/* Main Content */}
      <main className="lg:ml-64">{children}</main>
    </div>
  );
}