import { createClient } from '@/lib/supabase-server';
import {
  CalendarDays,
  Users,
  Building2,
  Images,
  Trophy,
  ArrowUpRight,
} from 'lucide-react';
import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';

type Stat = {
  label: string;
  value: number;
  icon: LucideIcon;
  href: string;
};

export default async function Admin() {
  const s = await createClient();

  const [
    { count: events },
    { count: upcoming },
    { count: board },
    { count: departments },
    { count: gallery },
    { count: achievements },
  ] = await Promise.all([
    s.from('events').select('*', { count: 'exact', head: true }),

    s
      .from('events')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'published')
      .gte('date', new Date().toISOString()),

    s
      .from('board_members')
      .select('*', { count: 'exact', head: true })
      .eq('active', true),

    s.from('departments').select('*', {
      count: 'exact',
      head: true,
    }),

    s.from('gallery_images').select('*', {
      count: 'exact',
      head: true,
    }),

    s.from('achievements').select('*', {
      count: 'exact',
      head: true,
    }),
  ]);

  const stats: Stat[] = [
    {
      label: 'Total Events',
      value: events ?? 0,
      icon: CalendarDays,
      href: '/admin/events',
    },
    {
      label: 'Upcoming Events',
      value: upcoming ?? 0,
      icon: CalendarDays,
      href: '/admin/events',
    },
    {
      label: 'Board Members',
      value: board ?? 0,
      icon: Users,
      href: '/admin/board',
    },
    {
      label: 'Departments',
      value: departments ?? 0,
      icon: Building2,
      href: '/admin/departments',
    },
    {
      label: 'Gallery Images',
      value: gallery ?? 0,
      icon: Images,
      href: '/admin/gallery',
    },
    {
      label: 'Achievements',
      value: achievements ?? 0,
      icon: Trophy,
      href: '/admin/achievements',
    },
  ];

  return (
    <div className="p-5 md:p-8">
      <h1 className="text-4xl font-black">Overview</h1>

      <p className="mt-2 text-white/45">
        OHANA content and operations at a glance.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Link
              href={stat.href}
              key={stat.label}
              className="card p-6 hover:border-[#c8a24a]/30"
            >
              <Icon className="gold-text" />

              <div className="mt-5 text-4xl font-black">
                {stat.value}
              </div>

              <div className="mt-1 text-sm text-white/45">
                {stat.label}
              </div>

              <ArrowUpRight
                className="mt-4 text-white/25"
                size={17}
              />
            </Link>
          );
        })}
      </div>
    </div>
  );
}