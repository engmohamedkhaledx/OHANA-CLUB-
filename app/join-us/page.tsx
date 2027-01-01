
"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2 } from "lucide-react";

import { createClient } from "@/lib/supabase-browser";
import { SiteShell } from "@/components/site-shell";
import { SectionHeading } from "@/components/section";

const schema = z.object({
  full_name: z.string().min(2),
  university_id: z.string().min(2),
  faculty: z.string().min(2),
  level: z.string().min(1),
  phone: z.string().min(7),
  email: z.email(),
  preferred_department: z.string().min(2),
  second_choice_department: z.string().optional(),
  previous_experience: z.string().optional(),
  why_join: z.string().min(20),
});

type Form = z.infer<typeof schema>;

type Department = {
  id: string;
  name: string;
  description: string | null;
  responsibilities: string[] | null;
  image_url: string | null;
};

export default function Join() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
    watch,
  } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: {
      preferred_department: "",
      second_choice_department: "",
    },
  });

  const [departments, setDepartments] = useState<Department[]>([]);
  const [done, setDone] = useState(false);

  const [selectedDepartment, setSelectedDepartment] =
    useState<Department | null>(null);

  const [showModal, setShowModal] = useState(false);

  const preferredDepartment = watch("preferred_department");
  const secondChoiceDepartment = watch(
    "second_choice_department"
  );

  useEffect(() => {
    async function loadDepartments() {
      const { data, error } = await createClient()
        .from("departments")
        .select(
          "id,name,description,responsibilities,image_url"
        )
        .order("name");

      if (error) {
        console.error(
          "Failed to load departments:",
          error
        );
        return;
      }

      setDepartments(data || []);
    }

    loadDepartments();
  }, []);

  /*
   * Open department preview
   */
  const openDepartmentModal = (departmentName: string) => {
    if (!departmentName) return;

    const department = departments.find(
      (d) => d.name === departmentName
    );

    if (!department) return;

    setSelectedDepartment(department);
    setShowModal(true);
  };

  /*
   * Preferred Department
   */
  const handlePreferredDepartmentChange = (
    value: string
  ) => {
    setValue("preferred_department", value, {
      shouldValidate: true,
      shouldDirty: true,
    });

    openDepartmentModal(value);
  };

  /*
   * Second Choice
   */
  const handleSecondChoiceChange = (
    value: string
  ) => {
    /*
     * Prevent choosing the same department
     * as Preferred Department.
     */
    if (
      value &&
      value === preferredDepartment
    ) {
      alert(
        "You cannot select the same department as your Preferred Department."
      );

      setValue(
        "second_choice_department",
        "",
        {
          shouldValidate: true,
          shouldDirty: true,
        }
      );

      return;
    }

    setValue(
      "second_choice_department",
      value,
      {
        shouldValidate: true,
        shouldDirty: true,
      }
    );

    /*
     * Open the same preview modal
     * for Second Choice.
     */
    if (value) {
      openDepartmentModal(value);
    }
  };

  /*
   * Submit Application
   */
  const submit = async (values: Form) => {
    const applicationId = crypto.randomUUID();
    const { error } = await createClient()
      .from("recruitment_applications")
      .insert({ id: applicationId, ...values });

    if (error) {
      alert(error.message);
      return;
    }

    try {
      const syncResponse = await fetch("/api/recruitment-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source_application_id: applicationId }),
      });
      if (!syncResponse.ok) {
        console.warn("Application was saved; tracker synchronization remains queued.");
      }
    } catch (syncError) {
      console.warn("Application was saved; tracker synchronization remains queued.", syncError);
    }

    setDone(true);

    reset({
      preferred_department: "",
      second_choice_department: "",
    });

    setSelectedDepartment(null);
    setShowModal(false);
  };

  /*
   * Close modal
   */
  const closeModal = () => {
    setShowModal(false);
    setSelectedDepartment(null);
  };

  return (
    <SiteShell>
      <div className="container-oh py-20">
        <SectionHeading
          eyebrow="Recruitment"
          title="Become part of OHANA."
          description="Bring your curiosity, discipline and ideas. Tell us where you want to contribute."
        />

        <div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr]">
          {/* ========================= */}
          {/* LEFT SIDE */}
          {/* ========================= */}

          <div>
            <h2 className="text-3xl font-black">
              Why join?
            </h2>

            <ul className="mt-6 grid gap-4 text-white/60">
              <li>
                • Learn through real projects and
                responsibilities.
              </li>

              <li>
                • Build communication, leadership and
                teamwork skills.
              </li>

              <li>
                • Meet students from different
                faculties and backgrounds.
              </li>

              <li>
                • Create events and experiences people
                remember.
              </li>

              <li>
                • Grow inside a supportive community.
              </li>
            </ul>
          </div>

          {/* ========================= */}
          {/* FORM */}
          {/* ========================= */}

          <form
            onSubmit={handleSubmit(submit)}
            className="card grid gap-4 p-6 md:grid-cols-2"
          >
            {/* ========================= */}
            {/* BASIC INFORMATION */}
            {/* ========================= */}

            {[
              ["full_name", "Full Name"],
              ["university_id", "University ID"],
              ["faculty", "Faculty"],
              ["level", "Level"],
              ["phone", "Phone Number"],
              ["email", "Email"],
            ].map(([name, label]) => (
              <label
                key={name}
                className="grid gap-2 text-sm"
              >
                <span>{label}</span>

                <input
                  {...register(name as keyof Form)}
                  className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none transition focus:border-[#c8a24a]"
                />

                {errors[name as keyof Form] && (
                  <span className="text-xs text-red-400">
                    Required / invalid
                  </span>
                )}
              </label>
            ))}

            {/* ========================= */}
            {/* PREFERRED DEPARTMENT */}
            {/* ========================= */}

            <label className="grid gap-2 text-sm">
              <span>Preferred Department</span>

              <select
                value={preferredDepartment || ""}
                onChange={(e) =>
                  handlePreferredDepartmentChange(
                    e.target.value
                  )
                }
                className="rounded-xl border border-white/10 bg-[#111] px-4 py-3 outline-none transition focus:border-[#c8a24a]"
              >
                <option value="" disabled>
                  Select a Department
                </option>

                {departments.map((department) => (
                  <option
                    key={department.id}
                    value={department.name}
                  >
                    {department.name}
                  </option>
                ))}
              </select>

              {errors.preferred_department && (
                <span className="text-xs text-red-400">
                  Please select a department.
                </span>
              )}
            </label>

            {/* ========================= */}
            {/* SECOND CHOICE */}
            {/* ========================= */}

            <label className="grid gap-2 text-sm">
              <span>Second Choice</span>

              <select
                value={secondChoiceDepartment || ""}
                onChange={(e) =>
                  handleSecondChoiceChange(
                    e.target.value
                  )
                }
                className="rounded-xl border border-white/10 bg-[#111] px-4 py-3 outline-none transition focus:border-[#c8a24a]"
              >
                <option value="">
                  None
                </option>

                {departments.map((department) => (
                  <option
                    key={department.id}
                    value={department.name}
                    disabled={
                      department.name ===
                      preferredDepartment
                    }
                  >
                    {department.name}
                    {department.name ===
                      preferredDepartment
                      ? " — Selected First"
                      : ""}
                  </option>
                ))}
              </select>

              {secondChoiceDepartment && (
                <span className="text-xs text-white/40">
                  Clicked department will open its
                  preview.
                </span>
              )}
            </label>

            {/* ========================= */}
            {/* PREVIOUS EXPERIENCE */}
            {/* ========================= */}

            <label className="grid gap-2 text-sm md:col-span-2">
              <span>Previous Experience</span>

              <textarea
                {...register("previous_experience")}
                rows={3}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none transition focus:border-[#c8a24a]"
              />
            </label>

            {/* ========================= */}
            {/* WHY JOIN */}
            {/* ========================= */}

            <label className="grid gap-2 text-sm md:col-span-2">
              <span>
                Why do you want to join OHANA?
              </span>

              <textarea
                {...register("why_join")}
                rows={5}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none transition focus:border-[#c8a24a]"
              />

              {errors.why_join && (
                <span className="text-xs text-red-400">
                  Please write at least 20 characters.
                </span>
              )}
            </label>

            {/* ========================= */}
            {/* SUBMIT */}
            {/* ========================= */}

            <button
              disabled={isSubmitting}
              className="rounded-full red-gradient px-6 py-3 font-bold transition hover:opacity-90 disabled:opacity-50 md:col-span-2"
            >
              {isSubmitting
                ? "Submitting…"
                : "Submit Application"}
            </button>

            {/* ========================= */}
            {/* SUCCESS */}
            {/* ========================= */}

            {done && (
              <div className="flex items-center gap-2 text-sm font-bold text-green-400 md:col-span-2">
                <CheckCircle2 size={18} />

                <span>
                  Application submitted successfully.
                  Thank you for choosing OHANA.
                </span>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* ================================================= */}
      {/* DEPARTMENT PREVIEW MODAL */}
      {/* ================================================= */}

      <AnimatePresence>
        {showModal && selectedDepartment && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
          >
            <motion.div
              className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#c8a24a]/30 bg-[#090909] p-6 shadow-2xl md:p-8"
              initial={{
                opacity: 0,
                scale: 0.9,
                y: 25,
              }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                scale: 0.9,
                y: 25,
              }}
              transition={{
                duration: 0.25,
              }}
              onClick={(e) =>
                e.stopPropagation()
              }
            >
              {/* ========================= */}
              {/* CLOSE BUTTON */}
              {/* ========================= */}

              <button
                type="button"
                onClick={closeModal}
                className="absolute right-5 top-5 rounded-full p-2 text-white/50 transition hover:bg-white/10 hover:text-white"
                aria-label="Close"
              >
                <X size={22} />
              </button>

              {/* ========================= */}
              {/* DEPARTMENT CONTENT */}
              {/* ========================= */}

              <div className="relative">
                <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#c8a24a]">
                  OHANA Department
                </p>

                <h2 className="mt-3 pr-10 text-3xl font-black md:text-5xl">
                  {selectedDepartment.name}
                </h2>

                {/* IMAGE */}

                {selectedDepartment.image_url && (
                  <div className="mt-6 overflow-hidden rounded-2xl border border-white/10">
                    <img
                      src={
                        selectedDepartment.image_url
                      }
                      alt={
                        selectedDepartment.name
                      }
                      className="h-52 w-full object-cover md:h-64"
                    />
                  </div>
                )}

                {/* DESCRIPTION */}

                {selectedDepartment.description && (
                  <div className="mt-6">
                    <h3 className="mb-2 text-lg font-bold text-[#c8a24a]">
                      About the Department
                    </h3>

                    <p className="text-base leading-7 text-white/65">
                      {
                        selectedDepartment.description
                      }
                    </p>
                  </div>
                )}

                {/* ========================= */}
                {/* RESPONSIBILITIES */}
                {/* ========================= */}

                {selectedDepartment
                  .responsibilities &&
                  selectedDepartment
                    .responsibilities.length > 0 && (
                    <div className="mt-8">
                      <h3 className="mb-4 text-lg font-bold text-[#c8a24a]">
                        What will you do?
                      </h3>

                      <div className="grid gap-3 sm:grid-cols-2">
                        {selectedDepartment.responsibilities.map(
                          (item, index) => (
                            <div
                              key={`${item}-${index}`}
                              className="rounded-xl border border-white/10 bg-white/[0.04] p-4 text-sm text-white/75 transition hover:border-[#c8a24a]/30"
                            >
                              <span className="mr-2 text-[#c8a24a]">
                                {String(
                                  index + 1
                                ).padStart(2, "0")}
                              </span>

                              {item}
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  )}

                {/* ========================= */}
                {/* ACTION BUTTONS */}
                {/* ========================= */}

                <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="flex-1 rounded-xl border border-white/15 px-5 py-3 font-semibold transition hover:bg-white/10"
                  >
                    Change Department
                  </button>

                  <button
                    type="button"
                    onClick={closeModal}
                    className="flex-1 rounded-xl bg-red-800 px-5 py-3 font-bold transition hover:bg-red-700"
                  >
                    Continue Application
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </SiteShell>
  );
}