import { SiteShell } from "@/components/site-shell";
import { SectionHeading } from "@/components/section";
import { Reveal } from "@/components/motion";
import { createClient } from "@/lib/supabase-server";
import { getAchievements } from "@/lib/queries";

export const metadata = {
  title: "Season Recap",
};

export default async function SeasonRecap() {
  const s = await createClient();


  
  const [{ data: sections }, { data: achievements }] = await Promise.all([
    s
      .from("season_recap_sections")
      .select("*")
      .eq("published", true)
      .order("display_order"),
    getAchievements(),
  ]);

  return (
    <SiteShell>
      <div className="container-oh py-20">
        <SectionHeading
          eyebrow="Season Recap"
          title="A season told through people, work and memories."
          description="A storytelling archive for the previous season, enriched with content managed from the admin dashboard."
        />

        <div className="relative ml-3 border-l border-[#c8a24a]/30 pl-8 md:ml-10 md:pl-12">
          {sections?.map((section, i) => (
            <Reveal key={section.id} delay={i * 0.03}>
              <article className="relative mb-14">
                {/* Timeline Dot */}
                <span className="absolute -left-[43px] top-1 h-5 w-5 rounded-full border-4 border-black bg-[#c8a24a] md:-left-[61px]" />

                {/* Number */}
                <div className="text-xs uppercase tracking-[.3em] gold-text">
                  {String(i + 1).padStart(2, "0")}
                </div>

                {/* Title */}
                <h2 className="mt-2 text-3xl font-black">
                  {section.title}
                </h2>

                {/* Description */}
                <p className="mt-3 max-w-3xl whitespace-pre-line leading-8 text-white/55">
                  {section.description}
                </p>

                {/* Season Recap Video */}
                {section.video_url && (
                  <div className="mt-8 max-w-5xl overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl">
                    <video
                      controls
                      playsInline
                      preload="metadata"
                      className="h-auto max-h-[650px] w-full object-contain"
                    >
                      <source
                        src={section.video_url}
                        type="video/mp4"
                      />

                      Your browser does not support the video tag.
                    </video>
                  </div>
                )}
              </article>
            </Reveal>
          ))}
        </div>

        {/* Season Highlight */}
        {achievements?.length ? (
          <div className="mt-12 card p-8">
            <div className="text-xs uppercase tracking-[.3em] gold-text">
              Season highlight
            </div>

            <h2 className="mt-2 text-3xl font-black">
              {achievements[0].title}
            </h2>

            <p className="mt-3 text-white/55">
              {achievements[0].description}
            </p>
          </div>
        ) : null}
      </div>
    </SiteShell>
  );
}