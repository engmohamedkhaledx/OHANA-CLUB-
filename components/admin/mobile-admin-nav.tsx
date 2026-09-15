"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Menu,
  X,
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

type Role = "super_admin" | "admin" | "recruitment_admin";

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

export default function MobileAdminNav({
  role,
}: {
  role: Role;
}) {
  const [open, setOpen] = useState(false);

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
    <>
      {/* Mobile Header */}
      <div className="sticky top-0 z-50 flex items-center justify-between border-b border-white/10 bg-[#070707]/95 px-5 py-4 backdrop-blur lg:hidden">
        <Link href={role === "recruitment_admin" ? "/admin/applications" : "/admin"}>
          <span className="text-2xl font-black">
            OHANA<span className="gold-text">.</span>
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open admin menu"
          className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-white transition hover:bg-white/[0.08]"
        >
          <Menu size={22} />
        </button>
      </div>

      {/* Overlay */}
      {open && (
        <button
          type="button"
          aria-label="Close admin menu"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-[70] w-[280px] border-r border-white/10 bg-[#070707] p-5 shadow-2xl transition-transform duration-300 lg:hidden ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between">
          <Link
            href={role === "recruitment_admin" ? "/admin/applications" : "/admin"}
            onClick={() => setOpen(false)}
          >
            <span className="text-2xl font-black">
              OHANA<span className="gold-text">.</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close admin menu"
            className="rounded-xl border border-white/10 bg-white/[0.04] p-2 text-white/70 transition hover:bg-white/[0.08] hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="mt-8 grid gap-1">
          {visibleNav.map(([label, href, Icon]) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-xl px-3 py-3.5 text-sm text-white/60 transition hover:bg-white/5 hover:text-white"
            >
              <Icon size={18} />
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
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3.5 text-sm text-white/50 transition hover:bg-white/5 hover:text-white"
          >
            <LogOut size={18} />
            Sign out
          </button>
        </form>
      </aside>
    </>
  );
}