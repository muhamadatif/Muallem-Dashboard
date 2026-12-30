"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { ChevronLeft } from "lucide-react";
import Button from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";
import FormField, { inputClass } from "@/components/ui/FormField";
import MultiSelect from "@/components/ui/MultiSelect";
import SelectField from "@/components/ui/SelectField";
import { useLang } from "@/lib/i18n";
import { useRouter } from "next/navigation";
import { cityOptions, governorateOptions, optionKey, schoolTypeOptions } from "@/lib/options";
import { issuesToFieldErrors } from "@/lib/form-errors";
import { REQUEST_STAGES, REQUEST_STAGE_KEYS, selectStages } from "@/lib/stages";
import { subjectOptions } from "@/lib/subjects";
import { useCreateSchoolRequest } from "../hooks/useCreateSchoolRequest";
import { useUpdateSchoolRequest } from "../hooks/useUpdateSchoolRequest";
import { schoolRequestSchema } from "../schemas/school-create.schema";
import { AVAILABILITY, SCHOOL_TYPES, STAGES } from "@/lib/options";
import { decodeSubjects } from "@/lib/subjects";
import { decodeStages } from "@/lib/stages";
import type { VacancyRecord } from "../types";
import type { InstitutionRecord } from "../server/institutions.queries";

type Props = { open: boolean; onClose: () => void; vacancy?: VacancyRecord | null; pageMode?: boolean; prefillSchool?: InstitutionRecord | null };

const EMPTY_FORM = {
  applicantType: "institution",
  schoolName: "",
  schoolType: "",
  governorate: "",
  city: "",
  contactPerson: "",
  phone: "",
  email: "",
  subjects: [] as string[],
  subjectOther: "",
  level: "",
  description: "",
  requirements: "",
  workingHours: "",
  startDate: "",
  educationStage: [] as string[],
  location: "",
  salaryMin: "",
  salaryMax: "",
};

type Form = typeof EMPTY_FORM;

export default function SchoolRequestFormDialog({ open, onClose, vacancy, pageMode = false, prefillSchool = null }: Props) {
  const { t, lang } = useLang();
  const ar = lang === "ar";
  const router = useRouter();
  const c = t.create;
  const f = t.filters;
  const [form, setForm] = useState<Form>(EMPTY_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [summary, setSummary] = useState<string[]>([]);
  const [dirty, setDirty] = useState(false);
  const [catalogSubjects, setCatalogSubjects] = useState<{ value: string; label: string }[]>([]);
  const summaryRef = useRef<HTMLDivElement>(null);
  const create = useCreateSchoolRequest();
  const updateMut = useUpdateSchoolRequest();
  const pending = create.isPending || updateMut.isPending;
  const isEdit = !!vacancy;

  useEffect(() => {
    if (!open) return;
    fetch("/api/subjects")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setCatalogSubjects(data.filter((s: any) => s.isActive !== false).map((s: any) => ({ value: s.key, label: lang === "ar" ? s.labelAr : s.labelEn })));
        }
      })
      .catch(() => {});
    if (vacancy) {
      setForm({
        applicantType: (vacancy.school.applicantType as "institution" | "individual") ?? "institution",
        schoolName: vacancy.school.name,
        schoolType: optionKey(SCHOOL_TYPES, vacancy.school.type),
        governorate: vacancy.school.city,
        city: vacancy.school.district ?? "",
        contactPerson: vacancy.school.contactPerson ?? "",
        phone: vacancy.school.phone ?? "",
        email: vacancy.school.email ?? "",
        subjects: decodeSubjects(vacancy.subject),
        subjectOther: decodeSubjects(vacancy.subject).find((k) => k.startsWith("custom:"))?.slice("custom:".length) ?? "",
        level: vacancy.level ?? "",
        description: (vacancy as any).description ?? "",
        requirements: (vacancy as any).requirements ?? "",
        workingHours: (vacancy as any).workingHours ?? "",
        startDate: (vacancy as any).startDate ? new Date((vacancy as any).startDate).toISOString().slice(0, 10) : "",
        educationStage: decodeStages(vacancy.educationStage),
        location: vacancy.location,
        salaryMin: vacancy.salaryMin ? String(vacancy.salaryMin) : "",
        salaryMax: vacancy.salaryMax ? String(vacancy.salaryMax) : "",
      });
    } else if (prefillSchool) {
      setForm({
        ...EMPTY_FORM,
        applicantType: (prefillSchool.applicantType as "institution" | "individual") ?? "institution",
        schoolName: prefillSchool.name,
        schoolType: optionKey(SCHOOL_TYPES, prefillSchool.type),
        governorate: prefillSchool.city,
        city: prefillSchool.district ?? "",
        contactPerson: prefillSchool.contactPerson ?? "",
        phone: prefillSchool.phone ?? "",
        email: prefillSchool.email ?? "",
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
    setSummary([]);
    setServerError("");
    setDirty(false);
  }, [open, vacancy, prefillSchool]);

  const update = (patch: Partial<Form>) => { setDirty(true); setForm((current) => ({ ...current, ...patch })); };

  const reset = useCallback(() => {
    setForm(EMPTY_FORM);
    setErrors({});
    setSummary([]);
    setServerError("");
    setDirty(false);
    create.reset();
    updateMut.reset();
  }, [create, update, updateMut]);

  const handleClose = () => {
    if (create.isPending || updateMut.isPending) return;
    if (dirty && !confirm(ar ? "تجاهل التعديلات؟" : "Discard changes?")) return;
    reset();
    onClose();
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = schoolRequestSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(issuesToFieldErrors(parsed.error.issues, { required: c.required, invalid: c.invalid }));
      const fieldLabels: Record<string, string> = ar
        ? { schoolName: "اسم المدرسة", governorate: "المحافظة", city: "المنطقة", phone: "الهاتف", subjects: "المواد", educationStage: "المراحل", location: "الموقع", subjectOther: "مادة أخرى" }
        : { schoolName: "School name", governorate: "Governorate", city: "Area", phone: "Phone", subjects: "Subjects", educationStage: "Stages", location: "Location", subjectOther: "Other subject" };
      const missing = [...new Set(parsed.error.issues.map((i) => String(i.path[0] ?? "")).filter(Boolean))].map((f) => fieldLabels[f] ?? f);
      setSummary(missing);
      requestAnimationFrame(() => summaryRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
      return;
    }
    setSummary([]);
    setErrors({});
    setServerError("");
    if (isEdit && vacancy) {
      updateMut.mutate({ id: vacancy.id, payload: parsed.data }, {
        onSuccess: () => { setForm(EMPTY_FORM); if (pageMode) router.push(`/requests/${vacancy.id}`); else onClose(); },
        onError: () => setServerError(c.failed),
      });
    } else {
      create.mutate(parsed.data, {
        onSuccess: () => { setForm(EMPTY_FORM); onClose(); },
        onError: (err) => {
          setServerError(isAxiosError(err) && err.response?.status === 409 ? c.duplicatePhone : c.failed);
        },
      });
    }
  };

  const err = (field: string) => errors[field];

  const formNode = (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {summary.length > 0 && (
            <div ref={summaryRef} role="alert" className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              <p className="font-semibold">{ar ? "حقول مطلوبة:" : "Required fields:"}</p>
              <ul className="mt-1 list-disc ps-5">
                {summary.map((s) => <li key={s}>{s}</li>)}
              </ul>
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-1.5">
              <SelectField
                label={c.applicantType}
                value={form.applicantType}
                placeholder={c.pick}
                options={[
                  { value: "institution", label: f.institutionType },
                  { value: "individual", label: f.individualType },
                ]}
                onChange={(applicantType) => update({ applicantType })}
              />
            </div>
            <FormField label={c.schoolName} htmlFor="request-schoolName" error={err("schoolName")}>
              <input
                id="request-schoolName"
                value={form.schoolName}
                onChange={(e) => update({ schoolName: e.target.value })}
                aria-invalid={!!err("schoolName")}
                className={inputClass}
              />
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-1.5">
              <SelectField
                label={c.schoolType}
                value={form.schoolType}
                placeholder={c.pick}
                options={schoolTypeOptions(lang)}
                onChange={(schoolType) => update({ schoolType })}
              />
            </div>
            <FormField label={c.contactPerson} htmlFor="request-contactPerson" error={err("contactPerson")}>
              <input
                id="request-contactPerson"
                value={form.contactPerson}
                onChange={(e) => update({ contactPerson: e.target.value })}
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

          <FormField label={c.address} htmlFor="request-location" error={err("location")}>
            <input
              id="request-location"
              value={form.location}
              onChange={(e) => update({ location: e.target.value })}
              aria-invalid={!!err("location")}
              className={inputClass}
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label={`${c.phone} (${ar ? "اختياري" : "optional"})`} htmlFor="request-phone" error={err("phone")}>
              <input
                id="request-phone"
                dir="ltr"
                inputMode="tel"
                value={form.phone}
                onChange={(e) => update({ phone: e.target.value })}
                placeholder="+20 1XX XXX XXXX"
                aria-invalid={!!err("phone")}
                className={inputClass}
              />
            </FormField>
            <FormField label={c.email} htmlFor="request-email" error={err("email")}>
              <input
                id="request-email"
                dir="ltr"
                type="email"
                value={form.email}
                onChange={(e) => update({ email: e.target.value })}
                aria-invalid={!!err("email")}
                className={inputClass}
              />
            </FormField>
          </div>

          <FormField label={c.description} htmlFor="request-description" error={err("description")}>
            <textarea id="request-description" rows={3} value={form.description} onChange={(e) => update({ description: e.target.value })} className={`${inputClass} h-auto py-3`} />
          </FormField>
          <FormField label={c.requirements} htmlFor="request-requirements" error={err("requirements")}>
            <textarea id="request-requirements" rows={3} value={form.requirements} onChange={(e) => update({ requirements: e.target.value })} className={`${inputClass} h-auto py-3`} />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label={c.workingHours} htmlFor="request-workingHours" error={err("workingHours")}>
              <input id="request-workingHours" value={form.workingHours} onChange={(e) => update({ workingHours: e.target.value })} className={inputClass} />
            </FormField>
            <FormField label={c.startDate} htmlFor="request-startDate" error={err("startDate")}>
              <input id="request-startDate" type="date" value={form.startDate} onChange={(e) => update({ startDate: e.target.value })} className={inputClass} />
            </FormField>
          </div>

          <FormField label={ar ? "المواد / الدور الوظيفي (ليست المرحلة التعليمية)" : "Subjects / teaching role (not education stage)"} htmlFor="request-subjects" error={err("subjects")}>
            <MultiSelect
              id="request-subjects"
              value={form.subjects}
              onChange={(subjects) => update({ subjects })}
              options={[...(catalogSubjects.length ? catalogSubjects : subjectOptions(lang)), ...form.subjects.filter((s) => s.startsWith("custom:")).map((s) => ({ value: s, label: s.slice("custom:".length) }))]}
              placeholder={c.subjectsPlaceholder}
              searchPlaceholder={c.searchSubjects}
              clearLabel={c.clear}
              noResultsLabel={c.noSubjects}
              invalid={!!err("subjects")}
            />
          </FormField>

          {form.subjects.includes("other") && (
            <FormField label={c.specifyRole} htmlFor="request-subjectOther" error={err("subjectOther")}>
              <input
                id="request-subjectOther"
                value={form.subjectOther}
                onChange={(e) => update({ subjectOther: e.target.value })}
                placeholder={c.specifyRolePlaceholder}
                aria-invalid={!!err("subjectOther")}
                className={inputClass}
              />
            </FormField>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label={`${t.common.stage}${ar ? " (المرحلة الدراسية)" : " (education stage)"} · ${c.stagesHint}`} htmlFor="request-stages" error={err("educationStage")}>
              <MultiSelect
                id="request-stages"
                value={form.educationStage}
                onChange={(next) => update({ educationStage: selectStages(form.educationStage, next) })}
                options={[...REQUEST_STAGES.map((s) => ({ value: s.key, label: lang === "ar" ? s.ar : s.en })), ...form.educationStage.filter((s) => !REQUEST_STAGE_KEYS.includes(s)).map((s) => ({ value: s, label: s }))]}
                placeholder={c.pick}
                searchPlaceholder={c.searchStages}
                clearLabel={c.clear}
                noResultsLabel={c.noSubjects}
                invalid={!!err("educationStage")}
              />
            </FormField>
            <FormField label={c.level} htmlFor="request-level" error={err("level")}>
              <input
                id="request-level"
                value={form.level}
                onChange={(e) => update({ level: e.target.value })}
                className={inputClass}
              />
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label={c.salaryMin} htmlFor="request-salaryMin" error={err("salaryMin")}>
              <input
                id="request-salaryMin"
                type="number"
                min={0}
                value={form.salaryMin}
                onChange={(e) => update({ salaryMin: e.target.value })}
                className={inputClass}
              />
            </FormField>
            <FormField label={c.salaryMax} htmlFor="request-salaryMax" error={err("salaryMax")}>
              <input
                id="request-salaryMax"
                type="number"
                min={0}
                value={form.salaryMax}
                onChange={(e) => update({ salaryMax: e.target.value })}
                className={inputClass}
              />
            </FormField>
          </div>

          <FormField label={c.requirements} htmlFor="request-requirements" error={err("requirements")}>
            <textarea
              id="request-requirements"
              rows={3}
              value={form.requirements}
              onChange={(e) => update({ requirements: e.target.value })}
              className={`${inputClass} h-auto py-3`}
            />
          </FormField>

          {serverError && (
            <p role="alert" className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {serverError}
            </p>
          )}
        </div>

        <footer className="flex items-center justify-end gap-2 border-t border-white/10 pt-4">
          <Button type="button" variant="ghost" onClick={handleClose} disabled={pending}>
            {c.cancel}
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? t.common.saving : c.save}
          </Button>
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
        <h1 className="mb-6 text-2xl font-bold text-white">{isEdit ? (lang === "ar" ? "تعديل طلب" : "Edit request") : c.requestTitle}</h1>
        {formNode}
      </div>
    );
  }
  return (
    <Dialog open={open} onClose={handleClose} title={isEdit ? (lang === "ar" ? "تعديل طلب" : "Edit request") : c.requestTitle} description={isEdit ? "" : c.requestDesc} closeLabel={c.cancel}>
      {formNode}
    </Dialog>
  );
}
