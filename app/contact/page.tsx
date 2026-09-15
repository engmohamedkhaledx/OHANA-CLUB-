import { SiteShell } from "@/components/site-shell";
import { SectionHeading } from "@/components/section";
import { Mail, Instagram, MapPin, Facebook } from "lucide-react";
import { createClient } from "@/lib/supabase-server";

export const metadata = {
  title: "Contact",
};

export default async function Contact() {
  const supabase = await createClient();

  const { data } = await supabase
    .from("site_settings")
    .select("key, value");

  const settings: Record<string, string> = {};

  data?.forEach((item) => {
    settings[item.key] = item.value;
  });

  const clubName = settings.club_name || "OHANA Club";
  const email = settings.email || "ohana.club@example.com";
  const location =
    settings.location || "University campus, Cairo, Egypt";
  const instagram = settings.instagram || "";
  const facebook = settings.facebook || "";
  const description =
    settings.description ||
    "A university student activity club focused on community, leadership, creativity and impact.";

  return (
    <SiteShell>
      <div className="container-oh py-20">
        <SectionHeading
          eyebrow="Contact"
          title="Let’s stay connected."
          description={description}
        />

        <div className="grid gap-5 md:grid-cols-3">
          {/* Email */}
          <a
            href={`mailto:${email}`}
            className="card group p-7 transition hover:-translate-y-1 hover:bg-white/[0.06]"
          >
            <Mail className="gold-text transition group-hover:scale-110" />

            <h3 className="mt-5 text-xl font-bold">Email</h3>

            <p className="mt-2 break-all text-white/55 transition group-hover:text-white/80">
              {email}
            </p>
          </a>

          {/* Instagram */}
          <a
            href={
              instagram
                ? instagram.startsWith("http")
                  ? instagram
                  : `https://instagram.com/${instagram.replace("@", "")}`
                : "#"
            }
            target={instagram ? "_blank" : undefined}
            rel={instagram ? "noopener noreferrer" : undefined}
            className="card group p-7 transition hover:-translate-y-1 hover:bg-white/[0.06]"
          >
            <Instagram className="gold-text transition group-hover:scale-110" />

            <h3 className="mt-5 text-xl font-bold">Instagram</h3>

            <p className="mt-2 text-white/55 transition group-hover:text-white/80">
              {instagram || "Follow OHANA for announcements and events."}
            </p>
          </a>

          {/* Location */}
          <div className="card p-7 transition hover:-translate-y-1 hover:bg-white/[0.06]">
            <MapPin className="gold-text" />

            <h3 className="mt-5 text-xl font-bold">Location</h3>

            <p className="mt-2 text-white/55">{location}</p>
          </div>
        </div>

        {/* Facebook */}
        {facebook && (
          <div className="mt-5">
            <a
              href={
                facebook.startsWith("http")
                  ? facebook
                  : `https://facebook.com/${facebook}`
              }
              target="_blank"
              rel="noopener noreferrer"
              className="card group flex items-center gap-4 p-6 transition hover:bg-white/[0.06]"
            >
              <Facebook className="gold-text transition group-hover:scale-110" />

              <div>
                <h3 className="font-bold">Facebook</h3>
                <p className="mt-1 text-sm text-white/50">
                  Connect with {clubName} on Facebook.
                </p>
              </div>
            </a>
          </div>
        )}
      </div>
    </SiteShell>
  );
}