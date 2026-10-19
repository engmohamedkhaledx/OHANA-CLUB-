"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function DeleteApplicationButton({
  applicationId,
}: {
  applicationId: string;
}) {
  const [deleting, setDeleting] = useState(false);

  const remove = async () => {
    if (
      !window.confirm(
        "Delete this application? This action cannot be undone."
      )
    ) {
      return;
    }

    setDeleting(true);

    try {
      const response = await fetch(
        `/api/admin/applications/${applicationId}`,
        { method: "DELETE" }
      );
      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          result?.error || "Failed to delete application."
        );
      }

      toast.success("Application deleted.");
      window.location.reload();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to delete application."
      );
      setDeleting(false);
    }
  };

  return (
    <button
      type="button"
      onClick={remove}
      disabled={deleting}
      className="inline-flex items-center gap-2 rounded-full border border-red-400/30 px-4 py-2 text-sm text-red-300 transition hover:bg-red-400/10 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Trash2 size={15} />
      {deleting ? "Deleting..." : "Delete"}
    </button>
  );
}
