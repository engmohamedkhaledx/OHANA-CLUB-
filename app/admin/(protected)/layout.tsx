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

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const s = await createClient();

  const {
    data: { user },
  } = await s.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const { data: admin, error } = await s
    .from("admin_profiles")
    .select("role, active")
    .eq("id", user.id)
    .single();

  if (error || !admin || !admin.active) {
    redirect("/admin/login");
  }

  let visibleNav;

  if (admin.role === "super_admin") {
    visibleNav = [
      ...nav,
      ["Admin Management", "/admin/admins", Users] as const,
    ];
  } else if (admin.role === "admin") {
    visibleNav = nav;
  } else if (admin.role === "recruitment_admin") {
    visibleNav = [
      ["Applications", "/admin/applications", FileText] as const,
    ];
  } else {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen bg-[#090909]">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-white/10 bg-[#070707] p-5 lg:block">
        <Link href="/admin">
          <span className="text-2xl font-black">
            OHANA<span className="gold-text">.</span>
          </span>
        </Link>

        <nav className="mt-8 grid gap-1">
          {visibleNav.map(([label, href, Icon]) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-white/60 hover:bg-white/5 hover:text-white"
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
          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-white/50 hover:bg-white/5">
            <LogOut size={17} />
            Sign out
          </button>
        </form>
      </aside>

      <main className="lg:ml-64">
        <div className="border-b border-white/10 px-5 py-4 lg:hidden">
          <Link href="/admin" className="font-black">
            OHANA<span className="gold-text">.</span>
          </Link>
        </div>

        {children}
      </main>
    </div>
  );
}