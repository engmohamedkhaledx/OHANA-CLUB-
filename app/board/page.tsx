import { SiteShell } from "@/components/site-shell";
import { SectionHeading } from "@/components/section";
import { BoardCard } from "@/components/board-card";
import { getBoard } from "@/lib/queries";

export const metadata = {
  title: "Board",
};

export default async function Board() {
  const { data, error } = await getBoard();

  if (error) {
    throw new Error(error.message);
  }

  const supervisor = data?.filter((m) =>
    m.position.toLowerCase().includes("supervisor")
  );

  const president = data?.filter(
    (m) =>
      m.position.toLowerCase().includes("president") &&
      !m.position.toLowerCase().includes("director")
  );

  const directors = data?.filter(
    (m) =>
      m.position.toLowerCase().includes("director") &&
      !m.position.toLowerCase().includes("vice") &&
      !m.position.toLowerCase().includes("president") &&
      !m.position.toLowerCase().includes("supervisor")
  );

  const vice = data?.filter((m) =>
    m.position.toLowerCase().includes("vice")
  );

  const special = data?.filter(
    (m) =>
      !m.position.toLowerCase().includes("supervisor") &&
      !m.position.toLowerCase().includes("president") &&
      !m.position.toLowerCase().includes("director") &&
      !m.position.toLowerCase().includes("vice")
  );

  return (
    <SiteShell>
      <div className="container-oh py-20">
        <SectionHeading
          eyebrow="Leadership"
          title="The OHANA Board."
          description="A dynamic team responsible for the direction, culture and execution of the club."
        />

        {/* Supervisor */}
        {supervisor?.length ? (
          <div className="mt-16">
            <SectionHeading
              eyebrow="Club Supervisor"
              title="Guidance & leadership."
            />

            <div className="mx-auto grid max-w-2xl gap-6 sm:grid-cols-2">
              {supervisor.map((m) => (
                <BoardCard
                  key={m.id}
                  member={m}
                  featured
                />
              ))}
            </div>
          </div>
        ) : null}

        {/* President */}
        <div className="mt-20">
          <SectionHeading
            eyebrow="Executive Board"
            title="Leadership first."
          />

          <div className="mx-auto grid max-w-2xl gap-6 sm:grid-cols-2">
            {president?.map((m) => (
              <BoardCard
                key={m.id}
                member={m}
                featured
              />
            ))}
          </div>
        </div>

        {/* Directors */}
        <div className="mt-20">
          <SectionHeading
            eyebrow="Directors"
            title="Department leadership."
          />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {directors?.map((m) => (
              <BoardCard
                key={m.id}
                member={m}
              />
            ))}
          </div>
        </div>

        {/* Vice Directors */}
        <div className="mt-20">
          <SectionHeading
            eyebrow="Vice Directors"
            title="The execution engine."
          />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {vice?.map((m) => (
              <BoardCard
                key={m.id}
                member={m}
              />
            ))}
          </div>
        </div>

        {/* Special Roles */}
        {special?.length ? (
          <div className="mt-20">
            <SectionHeading
              eyebrow="Creative Leadership"
              title="Specialized leadership roles."
            />

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {special.map((m) => (
                <BoardCard
                  key={m.id}
                  member={m}
                />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </SiteShell>
  );
}