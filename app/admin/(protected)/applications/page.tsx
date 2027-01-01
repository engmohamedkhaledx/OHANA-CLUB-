import { createClient } from "@/lib/supabase-server";
import ExportApplicationsButton from "@/components/admin/export-applications-button";
import DeleteApplicationButton from "@/components/admin/delete-application-button";
import RecruitmentSyncPanel from "@/components/admin/recruitment-sync-panel";

export default async function Applications() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("recruitment_applications")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (
    <div className="p-5 md:p-8">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <h1 className="text-4xl font-black">
            Recruitment Applications
          </h1>

          <p className="mt-2 text-sm text-white/45">
            Private admin-only applications.
          </p>

          <p className="mt-1 text-sm text-white/30">
            {data?.length ?? 0} application
            {data?.length === 1 ? "" : "s"}
          </p>
        </div>

        <ExportApplicationsButton applications={data ?? []} />
      </div>

      <RecruitmentSyncPanel />

      <div className="mt-8 grid gap-4">
        {data?.map((a) => (
          <article key={a.id} className="card p-6">
            <div className="flex flex-col justify-between gap-4 md:flex-row">
              <div>
                <h2 className="text-xl font-bold">
                  {a.full_name}
                </h2>

                <p className="mt-1 text-sm text-white/45">
                  {a.email} • {a.phone} • {a.university_id}
                </p>
              </div>

              <span className="text-xs gold-text">
                {new Date(a.created_at).toLocaleString("en-GB")}
              </span>
            </div>

            <div className="mt-4 flex justify-end">
              <DeleteApplicationButton applicationId={a.id} />
            </div>

            <div className="mt-5 grid gap-4 text-sm md:grid-cols-3">
              <div>
                <b>Faculty / Level</b>

                <p className="mt-1 text-white/50">
                  {a.faculty} / {a.level}
                </p>
              </div>

              <div>
                <b>Preferences</b>

                <p className="mt-1 text-white/50">
                  {a.preferred_department} /{" "}
                  {a.second_choice_department || "—"}
                </p>
              </div>

              <div>
                <b>Experience</b>

                <p className="mt-1 text-white/50">
                  {a.previous_experience || "None provided"}
                </p>
              </div>
            </div>

            <p className="mt-5 leading-7 text-white/60">
              <b>Why OHANA:</b> {a.why_join}
            </p>
          </article>
        ))}
      </div>

      {!data?.length && (
        <div className="card mt-8 p-8 text-white/45">
          No applications yet.
        </div>
      )}
    </div>
  );
}