export const dynamic = 'force-dynamic';

import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  ExternalLink,
} from 'lucide-react';

import { SiteShell } from '@/components/site-shell';
import { getPublishedEvents } from '@/lib/queries';
import { formatDate } from '@/lib/utils';

type EventDetailsProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function EventDetails({
  params,
}: EventDetailsProps) {
  const { slug } = await params;

  const { data, error } = await getPublishedEvents();

  if (error) {
    throw new Error(error.message);
  }

  const event = data?.find((item) => item.slug === slug);

  if (!event) {
    notFound();
  }

  const related = data
    ?.filter((item) => item.id !== event.id)
    .slice(0, 3);

  return (
    <SiteShell>
      <div className="container-oh py-14">
        <Link
          href="/events"
          className="inline-flex items-center gap-2 text-sm text-white/55"
        >
          <ArrowLeft size={16} />
          Back to events
        </Link>

        <div className="mt-8 overflow-hidden rounded-3xl border border-white/10">
          <div className="relative aspect-[21/9] bg-white/5">
            {event.cover_image_url ? (
              <Image
                src={event.cover_image_url}
                alt={event.name}
                fill
                className="object-cover"
              />
            ) : (
              <div className="pattern h-full" />
            )}
          </div>

          <div className="p-7 md:p-10">
            <div className="text-xs font-bold uppercase tracking-[.3em] gold-text">
              {event.event_type}
            </div>

            <h1 className="mt-3 text-4xl font-black md:text-6xl">
              {event.name}
            </h1>

            <div className="mt-6 flex flex-wrap gap-4 text-sm text-white/60">
              <span className="flex items-center gap-2">
                <CalendarDays size={17} />
                {formatDate(event.date)}
                {event.time && ` • ${event.time}`}
              </span>

              {event.location && (
                <span className="flex items-center gap-2">
                  <MapPin size={17} />
                  {event.location}
                </span>
              )}
            </div>

            <p className="mt-8 max-w-4xl whitespace-pre-line text-lg leading-8 text-white/65">
              {event.description}
            </p>

            {event.registration_link && (
              <a
                href={event.registration_link}
                target="_blank"
                rel="noreferrer"
                className="mt-8 inline-flex items-center gap-2 rounded-full red-gradient px-6 py-3 font-bold"
              >
                Register
                <ExternalLink size={16} />
              </a>
            )}
          </div>
        </div>

        {related?.length ? (
          <section className="mt-20">
            <h2 className="text-3xl font-black">
              Related Events
            </h2>

            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {related.map((item) => (
                <Link
                  href={`/events/${item.slug}`}
                  key={item.id}
                  className="card p-5 hover:border-[#c8a24a]/30"
                >
                  <div className="text-xs uppercase gold-text">
                    {item.event_type}
                  </div>

                  <h3 className="mt-2 font-bold">
                    {item.name}
                  </h3>

                  <p className="mt-2 text-sm text-white/45">
                    {formatDate(item.date)}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </SiteShell>
  );
}