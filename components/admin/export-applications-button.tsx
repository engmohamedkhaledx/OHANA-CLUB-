"use client";

import * as XLSX from "xlsx";

type Application = Record<string, unknown>;

interface ExportApplicationsButtonProps {
  applications: Application[];
}

export default function ExportApplicationsButton({
  applications,
}: ExportApplicationsButtonProps) {
  function handleExport() {
    if (!applications.length) {
      return;
    }

    const rows = applications.map((application) => ({
      "Application ID": application.id ?? "",
      "Full Name": application.full_name ?? "",
      Email: application.email ?? "",
      Phone: application.phone ?? "",
      "University ID": application.university_id ?? "",
      Faculty: application.faculty ?? "",
      Level: application.level ?? "",
      "Preferred Department":
        application.preferred_department ?? "",
      "Second Choice Department":
        application.second_choice_department ?? "",
      "Previous Experience":
        application.previous_experience ?? "",
      "Why Join OHANA": application.why_join ?? "",
      "Created At": application.created_at
        ? new Date(
            String(application.created_at)
          ).toLocaleString("en-GB")
        : "",
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Applications"
    );

    worksheet["!cols"] = [
      { wch: 38 },
      { wch: 25 },
      { wch: 30 },
      { wch: 18 },
      { wch: 18 },
      { wch: 25 },
      { wch: 12 },
      { wch: 28 },
      { wch: 28 },
      { wch: 35 },
      { wch: 50 },
      { wch: 22 },
    ];

    const date = new Date().toISOString().split("T")[0];

    XLSX.writeFile(
      workbook,
      `OHANA-Recruitment-Applications-${date}.xlsx`
    );
  }

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={!applications.length}
      className="rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-40"
    >
      Export Excel
    </button>
  );
}