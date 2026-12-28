"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { ChevronLeft } from "lucide-react";
import Button from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";
import FormField, { inputClass } from "@/components/ui/FormField";
import MultiSelect from "@/components/ui/MultiSelect";
import SelectField from "@/components/ui/SelectField";
import { useLang } from "@/lib/i18n";
import { AVAILABILITY, availabilityOptions, cityOptions, governorateOptions, stageKeyOf, stageOptions, STAGES } from "@/lib/options";
import { issuesToFieldErrors } from "@/lib/form-errors";
import { decodeSubjects, subjectOptions } from "@/lib/subjects";
import { useCreateTeacher } from "../hooks/useCreateTeacher";
import { useUpdateTeacher } from "../hooks/useUpdateTeacher";
import { teacherCreateSchema } from "../schemas/teacher-create.schema";
import type { TeacherRecord } from "../types";
import TeacherCvSection from "./TeacherCvSection";

type Props = { open: boolean; onClose: () => void; teacher?: TeacherRecord | null; pageMode?: boolean };

const EMPTY_FORM = {
  fullName: "",
  phone: "",
  email: "",
  subjects: [] as string[],
  educationStage: "",
  governorate: "",
  city: "",
  yearsExperience: "",
  salaryMin: "",
  salaryMax: "",
  availability: "immediate",
};

type Form = typeof EMPTY_FORM;

const keyOf = (list: { key: string; ar: string; en: string; aliases?: string[] }[], value: string) =>
  list.find((o) => o.ar === value || o.en === value || o.key === value)?.key ?? "";

const teacherToForm = (t: TeacherRecord): Form => ({
  fullName: t.fullName,
  phone: t.phone,
  email: t.email ?? "",
  subjects: decodeSubjects(t.subjects),
  educationStage: keyOf(STAGES, t.educationStage),
  governorate: t.city,
  city: t.district ?? "",
  yearsExperience: t.yearsExperience ? String(t.yearsExperience) : "",
  salaryMin: t.salaryMin ? String(t.salaryMin) : "",
  salaryMax: t.salaryMax ? String(t.salaryMax) : "",
  availability: keyOf(AVAILABILITY, t.availability) || "immediate",
});

export default function TeacherFormDialog({ open, onClose, teacher, pageMode = false }: Props) {
  const { t, lang } = useLang();
  const ar = lang === "ar";
  const c = t.create;
  const [form, setForm] = useState<Form>(EMPTY_FORM);
  const [cvUrl, setCvUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const create = useCreateTeacher();
  const update = useUpdateTeacher();
  const pending = create.isPending || update.isPending;
  const isEdit = !!teacher;

  useEffect(() => {
    if (open) {
      setForm(teacher ? teacherToForm(teacher) : EMPTY_FORM);
      setCvUrl(teacher?.cvUrl ?? null);
      setErrors({});
      setServerError("");
    }
  }, [open, teacher]);

  const updateForm = (patch: Partial<Form>) => setForm((current) => ({ ...current, ...patch }));

  const handleClose = () => {
    if (pending) return;
    setForm(EMPTY_FORM);
    setErrors({});
    setServerError("");
    onClose();
  };

  const uploadStandaloneCv = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/teachers/cv", { method: "POST", body: formData });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "Upload failed");
    return data.cvUrl as string;
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = teacherCreateSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(issuesToFieldErrors(parsed.error.issues, { required: c.required, invalid: c.invalid }));
      return;
    }
    if (!isEdit && !cvUrl) {
      setErrors({ cvUrl: ar ? "لازم ترفع السيرة الذاتية قبل ما تحفظ." : "Please upload a CV before saving." });
      return;
    }
    setErrors({});
    setServerError("");
    try {
      if (isEdit && teacher) await update.mutateAsync({ id: teacher.id, payload: parsed.data });
      else await create.mutateAsync({ ...parsed.data, cvUrl });
      setForm(EMPTY_FORM);
      setCvUrl(null);
      onClose();
    } catch (err) {
      const duplicate = (err as any)?.response?.status === 409;
      setServerError(duplicate ? c.duplicatePhone : c.failed);
    }
  };

  const err = (field: string) => errors[field];
  const stageOpts = stageOptions(lang);

  const formNode = (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label={c.fullName} htmlFor="teacher-fullName" error={err("fullName")}>
              <input id="teacher-fullName" value={form.fullName} onChange={(e) => updateForm({ fullName: e.target.value })} aria-invalid={!!err("fullName")} className={inputClass} />
            </FormField>
            <FormField label={c.phone} htmlFor="teacher-phone" error={err("phone")}>
              <input id="teacher-phone" dir="ltr" inputMode="tel" value={form.phone} onChange={(e) => updateForm({ phone: e.target.value })} placeholder="+20 1XX XXX XXXX" aria-invalid={!!err("phone")} className={inputClass} />
            </FormField>
            <FormField label={c.email} htmlFor="teacher-email" error={err("email")}>
              <input id="teacher-email" dir="ltr" type="email" value={form.email} onChange={(e) => updateForm({ email: e.target.value })} aria-invalid={!!err("email")} className={inputClass} />
            </FormField>
            <FormField label={c.experience} htmlFor="teacher-experience" error={err("yearsExperience")}>
              <input id="teacher-experience" type="number" min={0} value={form.yearsExperience} onChange={(e) => updateForm({ yearsExperience: e.target.value })} className={inputClass} />
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-1.5">
              <SelectField label={c.governorate} value={form.governorate} placeholder={c.pick} options={governorateOptions(lang)} onChange={(governorate) => updateForm({ governorate, city: "" })} />
              {err("governorate") && <p className="text-xs text-rose-300">{err("governorate")}</p>}
            </div>
            <div className="flex min-w-0 flex-col gap-1.5">
              <SelectField label={c.city} value={form.city} placeholder={c.pick} options={cityOptions(form.governorate, lang)} disabled={!form.governorate} onChange={(city) => updateForm({ city })} />
              {err("city") && <p className="text-xs text-rose-300">{err("city")}</p>}
            </div>
          </div>

          <FormField label={c.subjects} htmlFor="teacher-subjects" error={err("subjects")}>
            <MultiSelect id="teacher-subjects" value={form.subjects} onChange={(subjects) => updateForm({ subjects })} options={subjectOptions(lang)} placeholder={c.subjectsPlaceholder} searchPlaceholder={c.searchSubjects} clearLabel={c.clear} noResultsLabel={c.noSubjects} invalid={!!err("subjects")} />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-1.5">
              <SelectField label={t.common.stage} value={form.educationStage} placeholder={c.pick} options={stageOpts} onChange={(educationStage) => updateForm({ educationStage })} />
              {err("educationStage") && <p className="text-xs text-rose-300">{err("educationStage")}</p>}
            </div>
            <div className="flex min-w-0 flex-col gap-1.5">
              <SelectField label={t.common.available} value={form.availability} placeholder={c.pick} options={availabilityOptions(lang)} onChange={(availability) => updateForm({ availability })} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label={c.salaryMin} htmlFor="teacher-salaryMin" error={err("salaryMin")}>
              <input id="teacher-salaryMin" type="number" min={0} value={form.salaryMin} onChange={(e) => updateForm({ salaryMin: e.target.value })} className={inputClass} />
            </FormField>
            <FormField label={c.salaryMax} htmlFor="teacher-salaryMax" error={err("salaryMax")}>
              <input id="teacher-salaryMax" type="number" min={0} value={form.salaryMax} onChange={(e) => updateForm({ salaryMax: e.target.value })} className={inputClass} />
            </FormField>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <h3 className="mb-3 text-sm font-semibold text-white">
              {lang === "ar" ? "السيرة الذاتية" : "CV"}
              {!isEdit && <span className="text-rose-300"> *</span>}
            </h3>
            <TeacherCvSection
              teacherId={teacher?.id}
              cvUrl={cvUrl}
              compact
              onUploaded={(url) => {
                setCvUrl(url);
                if (err("cvUrl")) setErrors((current) => ({ ...current, cvUrl: "" }));
              }}
              onFileUpload={isEdit ? undefined : uploadStandaloneCv}
              error={err("cvUrl")}
            />
          </div>

          {serverError && (
            <p role="alert" className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{serverError}</p>
          )}
        </div>

        <footer className="flex items-center justify-end gap-2 border-t border-white/10 pt-4">
          <Button type="button" variant="ghost" onClick={handleClose} disabled={pending}>{c.cancel}</Button>
          <Button type="submit" disabled={pending}>{pending ? t.common.saving : c.save}</Button>
        </footer>
      </form>
  );
  if (pageMode) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <button type="button" onClick={handleClose} className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-teal-200 transition hover:text-white">
          {lang === "ar" ? "رجوع" : "Back"}
          <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
        </button>
        <h1 className="mb-6 text-2xl font-bold text-white">{isEdit ? (lang === "ar" ? "تعديل مدرس" : "Edit teacher") : c.teacherTitle}</h1>
        {formNode}
      </div>
    );
  }
  return (
    <Dialog open={open} onClose={handleClose} title={isEdit ? (lang === "ar" ? "تعديل مدرس" : "Edit teacher") : c.teacherTitle} description={isEdit ? "" : c.teacherDesc} closeLabel={c.cancel}>
      {formNode}
    </Dialog>
  );
}
