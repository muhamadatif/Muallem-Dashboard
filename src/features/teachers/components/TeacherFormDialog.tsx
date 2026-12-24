"use client";

import { useCallback, useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import Button from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";
import FormField, { inputClass } from "@/components/ui/FormField";
import MultiSelect from "@/components/ui/MultiSelect";
import SelectField from "@/components/ui/SelectField";
import { useLang } from "@/lib/i18n";
import { availabilityOptions, cityOptions, governorateOptions, stageOptions } from "@/lib/options";
import { issuesToFieldErrors } from "@/lib/form-errors";
import { subjectOptions } from "@/lib/subjects";
import { useCreateTeacher } from "../hooks/useCreateTeacher";
import { teacherCreateSchema } from "../schemas/teacher-create.schema";

type Props = { open: boolean; onClose: () => void };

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

export default function TeacherFormDialog({ open, onClose }: Props) {
  const { t, lang } = useLang();
  const c = t.create;
  const [form, setForm] = useState<Form>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const create = useCreateTeacher();

  const update = (patch: Partial<Form>) => setForm((current) => ({ ...current, ...patch }));

  const reset = useCallback(() => {
    setForm(EMPTY_FORM);
    setErrors({});
    setServerError("");
    create.reset();
  }, [create]);

  const handleClose = () => {
    if (create.isPending) return;
    reset();
    onClose();
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = teacherCreateSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(issuesToFieldErrors(parsed.error.issues, { required: c.required, invalid: c.invalid }));
      return;
    }
    setErrors({});
    setServerError("");
    create.mutate(parsed.data, {
      onSuccess: () => {
        reset();
        onClose();
      },
      onError: (err) => {
        const duplicate = isAxiosError(err) && err.response?.status === 409;
        setServerError(duplicate ? c.duplicatePhone : c.failed);
      },
    });
  };

  const err = (field: string) => errors[field];
  const stageOpts = stageOptions(lang);

  return (
    <Dialog open={open} onClose={handleClose} title={c.teacherTitle} description={c.teacherDesc} closeLabel={c.cancel}>
      <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label={c.fullName} htmlFor="teacher-fullName" error={err("fullName")}>
              <input
                id="teacher-fullName"
                value={form.fullName}
                onChange={(e) => update({ fullName: e.target.value })}
                aria-invalid={!!err("fullName")}
                className={inputClass}
              />
            </FormField>
            <FormField label={c.phone} htmlFor="teacher-phone" error={err("phone")}>
              <input
                id="teacher-phone"
                dir="ltr"
                inputMode="tel"
                value={form.phone}
                onChange={(e) => update({ phone: e.target.value })}
                placeholder="+20 1XX XXX XXXX"
                aria-invalid={!!err("phone")}
                className={inputClass}
              />
            </FormField>
            <FormField label={c.email} htmlFor="teacher-email" error={err("email")}>
              <input
                id="teacher-email"
                dir="ltr"
                type="email"
                value={form.email}
                onChange={(e) => update({ email: e.target.value })}
                aria-invalid={!!err("email")}
                className={inputClass}
              />
            </FormField>
            <FormField label={c.experience} htmlFor="teacher-experience" error={err("yearsExperience")}>
              <input
                id="teacher-experience"
                type="number"
                min={0}
                value={form.yearsExperience}
                onChange={(e) => update({ yearsExperience: e.target.value })}
                className={inputClass}
              />
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-1.5">
              <SelectField
                label={c.governorate}
                value={form.governorate}
                placeholder={c.pick}
                options={governorateOptions(lang)}
                onChange={(governorate) => update({ governorate, city: "" })}
              />
              {err("governorate") && <p className="text-xs text-rose-300">{err("governorate")}</p>}
            </div>
            <div className="flex min-w-0 flex-col gap-1.5">
              <SelectField
                label={c.city}
                value={form.city}
                placeholder={c.pick}
                options={cityOptions(form.governorate, lang)}
                disabled={!form.governorate}
                onChange={(city) => update({ city })}
              />
              {err("city") && <p className="text-xs text-rose-300">{err("city")}</p>}
            </div>
          </div>

          <FormField label={c.subjects} htmlFor="teacher-subjects" error={err("subjects")}>
            <MultiSelect
              id="teacher-subjects"
              value={form.subjects}
              onChange={(subjects) => update({ subjects })}
              options={subjectOptions(lang)}
              placeholder={c.subjectsPlaceholder}
              searchPlaceholder={c.searchSubjects}
              clearLabel={c.clear}
              noResultsLabel={c.noSubjects}
              invalid={!!err("subjects")}
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-1.5">
              <SelectField
                label={t.common.stage}
                value={form.educationStage}
                placeholder={c.pick}
                options={stageOpts}
                onChange={(educationStage) => update({ educationStage })}
              />
              {err("educationStage") && <p className="text-xs text-rose-300">{err("educationStage")}</p>}
            </div>
            <div className="flex min-w-0 flex-col gap-1.5">
              <SelectField
                label={t.common.available}
                value={form.availability}
                placeholder={c.pick}
                options={availabilityOptions(lang)}
                onChange={(availability) => update({ availability })}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label={c.salaryMin} htmlFor="teacher-salaryMin" error={err("salaryMin")}>
              <input
                id="teacher-salaryMin"
                type="number"
                min={0}
                value={form.salaryMin}
                onChange={(e) => update({ salaryMin: e.target.value })}
                className={inputClass}
              />
            </FormField>
            <FormField label={c.salaryMax} htmlFor="teacher-salaryMax" error={err("salaryMax")}>
              <input
                id="teacher-salaryMax"
                type="number"
                min={0}
                value={form.salaryMax}
                onChange={(e) => update({ salaryMax: e.target.value })}
                className={inputClass}
              />
            </FormField>
          </div>

          {serverError && (
            <p role="alert" className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {serverError}
            </p>
          )}
        </div>

        <footer className="flex items-center justify-end gap-2 border-t border-white/10 px-6 py-4">
          <Button type="button" variant="ghost" onClick={handleClose} disabled={create.isPending}>
            {c.cancel}
          </Button>
          <Button type="submit" disabled={create.isPending}>
            {create.isPending ? t.common.saving : c.save}
          </Button>
        </footer>
      </form>
    </Dialog>
  );
}
