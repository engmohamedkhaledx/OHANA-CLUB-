"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import { UploadImage } from "./upload-image";
import { Pencil, Trash2, Plus, X, Upload } from "lucide-react";
import { toast } from "sonner";

type Field = {
  key: string;
  label: string;
  type?:
    | "text"
    | "textarea"
    | "date"
    | "time"
    | "number"
    | "select"
    | "image"
    | "video"
    | "checkbox";
  required?: boolean;
  options?: { label: string; value: string }[];
  bucket?: string;
  array?: boolean;
};

export function AdminCrud({
  title,
  table,
  fields,
  select = "*",
  order = "created_at",
  orderAscending = false,
  transformBeforeSave,
  transformRow,
}: {
  title: string;
  table: string;
  fields: Field[];
  select?: string;
  order?: string;
  orderAscending?: boolean;
  transformBeforeSave?: (x: any) => any;
  transformRow?: (x: any) => any;
}) {
  const [rows, setRows] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [uploadingVideo, setUploadingVideo] = useState<string | null>(null);

  const client = createClient();

  const load = async () => {
    setLoading(true);

    const { data, error } = await client
      .from(table)
      .select(select)
      .order(order, {
        ascending: orderAscending,
      });

    if (error) {
      toast.error(error.message);
    }

    const processedRows =
      (data || []).map((row) =>
        transformRow ? transformRow(row) : row
      );

    setRows(processedRows);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const uploadVideo = async (
    file: File,
    field: Field
  ) => {
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      toast.error("Please select a valid video file.");
      return;
    }

    const maxSize = 100 * 1024 * 1024;

    if (file.size > maxSize) {
      toast.error("Video must be smaller than 100MB.");
      return;
    }

    setUploadingVideo(field.key);

    try {
      const extension =
        file.name.split(".").pop()?.toLowerCase() || "mp4";

      const fileName = `${Date.now()}-${crypto.randomUUID()}.${extension}`;

      const bucket = field.bucket || "season-recap";

      const { error: uploadError } = await client.storage
        .from(bucket)
        .upload(fileName, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });

      if (uploadError) {
        throw uploadError;
      }

      const { data } = client.storage
        .from(bucket)
        .getPublicUrl(fileName);

      setForm({
        ...form,
        [field.key]: data.publicUrl,
      });

      toast.success("Video uploaded successfully.");
    } catch (error: any) {
      console.error(error);
      toast.error(error?.message || "Failed to upload video.");
    } finally {
      setUploadingVideo(null);
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();

    const processedForm = { ...form };

    fields.forEach((field) => {
      if (field.array) {
        const value = processedForm[field.key];

        if (typeof value === "string") {
          processedForm[field.key] = value
            .split(",")
            .map((item: string) => item.trim())
            .filter(Boolean);
        }
      }
    });

    const payload = transformBeforeSave
      ? transformBeforeSave(processedForm)
      : processedForm;

    const result = editing
      ? await client
          .from(table)
          .update(payload)
          .eq("id", editing.id)
      : await client.from(table).insert(payload);

    if (result.error) {
      toast.error(result.error.message);
    } else {
      toast.success(
        editing ? "Updated successfully" : "Created successfully"
      );

      setOpen(false);
      setEditing(null);
      setForm({});
      load();
    }
  };

  const remove = async (id: string) => {
    if (
      !confirm(
        "Delete this item? This action cannot be undone."
      )
    ) {
      return;
    }

    const { error } = await client
      .from(table)
      .delete()
      .eq("id", id);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Deleted");
      load();
    }
  };

  const start = (row?: any) => {
    setEditing(row || null);

    if (row) {
      const initialForm = { ...row };

      fields.forEach((field) => {
        if (
          field.array &&
          Array.isArray(initialForm[field.key])
        ) {
          initialForm[field.key] =
            initialForm[field.key].join(", ");
        }
      });

      setForm(initialForm);
    } else {
      setForm(
        Object.fromEntries(
          fields.map((field) => [
            field.key,
            field.type === "checkbox" ? false : "",
          ])
        )
      );
    }

    setOpen(true);
  };

  return (
    <div className="p-5 md:p-8">
      {/* HEADER */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black">
            {title}
          </h1>

          <p className="mt-2 text-sm text-white/45">
            Manage {title.toLowerCase()} with Supabase.
          </p>
        </div>

        <button
          onClick={() => start()}
          className="inline-flex items-center gap-2 rounded-full red-gradient px-5 py-3 text-sm font-bold"
        >
          <Plus size={17} />
          Add
        </button>
      </div>

      {/* TABLE */}
      <div className="mt-8 overflow-x-auto rounded-2xl border border-white/10">
        <table className="w-full text-left text-sm">
          <thead className="bg-white/5 text-white/50">
            <tr>
              {fields.slice(0, 4).map((field) => (
                <th
                  key={field.key}
                  className="px-4 py-3 font-medium"
                >
                  {field.label}
                </th>
              ))}

              <th className="px-4 py-3">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-white/40"
                >
                  Loading…
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-t border-white/5"
                >
                  {fields.slice(0, 4).map((field) => (
                    <td
                      key={field.key}
                      className="max-w-xs truncate px-4 py-4"
                    >
                      {field.type === "checkbox"
                        ? row[field.key]
                          ? "Yes"
                          : "No"
                        : field.type === "image"
                        ? row[field.key]
                          ? "Image"
                          : "—"
                        : field.type === "video"
                        ? row[field.key]
                          ? "Video"
                          : "—"
                        : Array.isArray(row[field.key])
                        ? row[field.key].join(", ")
                        : row[field.key] ?? "—"}
                    </td>
                  ))}

                  <td className="px-4 py-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => start(row)}
                        className="rounded-lg bg-white/5 p-2"
                      >
                        <Pencil size={15} />
                      </button>

                      <button
                        onClick={() => remove(row.id)}
                        className="rounded-lg bg-red-500/10 p-2 text-red-400"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL */}
      {open && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-black/80 p-4">
          <form
            onSubmit={save}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#111] p-6"
          >
            {/* MODAL HEADER */}
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black">
                {editing ? "Edit" : "Create"} {title}
              </h2>

              <button
                type="button"
                onClick={() => setOpen(false)}
              >
                <X />
              </button>
            </div>

            {/* FIELDS */}
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {fields.map((field) => (
                <label
                  key={field.key}
                  className={`grid gap-2 text-sm ${
                    field.type === "textarea" ||
                    field.type === "video"
                      ? "md:col-span-2"
                      : ""
                  }`}
                >
                  <span>{field.label}</span>

                  {/* TEXTAREA */}
                  {field.type === "textarea" ? (
                    <textarea
                      required={field.required}
                      rows={4}
                      value={form[field.key] ?? ""}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          [field.key]: e.target.value,
                        })
                      }
                      placeholder={
                        field.array
                          ? "Enter items separated by commas"
                          : undefined
                      }
                      className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-[#c8a24a]"
                    />
                  ) : field.type === "select" ? (
                    /* SELECT */
                    <select
                      required={field.required}
                      value={form[field.key] ?? ""}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          [field.key]: e.target.value,
                        })
                      }
                      className="rounded-xl border border-white/10 bg-[#151515] px-4 py-3"
                    >
                      <option value="">
                        Select…
                      </option>

                      {field.options?.map((option) => (
                        <option
                          key={option.value}
                          value={option.value}
                        >
                          {option.label}
                        </option>
                      ))}
                    </select>
                  ) : field.type === "image" ? (
                    /* IMAGE */
                    <div className="grid gap-2">
                      <input
                        value={form[field.key] ?? ""}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            [field.key]: e.target.value,
                          })
                        }
                        placeholder="Image URL"
                        className="rounded-xl border border-white/10 bg-white/5 px-4 py-3"
                      />

                      <UploadImage
                        bucket={
                          field.bucket ||
                          "gallery-images"
                        }
                        onUploaded={(url) =>
                          setForm({
                            ...form,
                            [field.key]: url,
                          })
                        }
                      />
                    </div>
                  ) : field.type === "video" ? (
                    /* VIDEO */
                    <div className="grid gap-3">
                      <input
                        value={form[field.key] ?? ""}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            [field.key]: e.target.value,
                          })
                        }
                        placeholder="Video URL"
                        className="rounded-xl border border-white/10 bg-white/5 px-4 py-3"
                      />

                      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-4 text-sm font-semibold transition hover:bg-white/10">
                        <Upload size={17} />

                        {uploadingVideo === field.key
                          ? "Uploading..."
                          : "Upload Video"}

                        <input
                          type="file"
                          accept="video/*"
                          className="hidden"
                          disabled={
                            uploadingVideo === field.key
                          }
                          onChange={(e) => {
                            const file =
                              e.target.files?.[0];

                            if (file) {
                              uploadVideo(file, field);
                            }

                            e.currentTarget.value = "";
                          }}
                        />
                      </label>

                      {form[field.key] && (
                        <div className="overflow-hidden rounded-xl border border-white/10 bg-black">
                          <video
                            src={form[field.key]}
                            controls
                            className="max-h-72 w-full"
                          />
                        </div>
                      )}
                    </div>
                  ) : field.type === "checkbox" ? (
                    /* CHECKBOX */
                    <input
                      type="checkbox"
                      checked={!!form[field.key]}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          [field.key]:
                            e.target.checked,
                        })
                      }
                      className="h-5 w-5"
                    />
                  ) : (
                    /* INPUT */
                    <input
                      required={field.required}
                      type={field.type || "text"}
                      value={form[field.key] ?? ""}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          [field.key]:
                            field.type === "number"
                              ? Number(
                                  e.target.value
                                )
                              : e.target.value,
                        })
                      }
                      className="rounded-xl border border-white/10 bg-white/5 px-4 py-3"
                    />
                  )}
                </label>
              ))}
            </div>

            {/* BUTTONS */}
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full border border-white/10 px-5 py-3"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={uploadingVideo !== null}
                className="rounded-full red-gradient px-6 py-3 font-bold disabled:cursor-not-allowed disabled:opacity-50"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}