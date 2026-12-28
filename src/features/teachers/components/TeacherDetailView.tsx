"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import Button from "@/components/ui/Button";
import GlassCard from "@/components/ui/GlassCard";
import { useLang } from "@/lib/i18n";
import { fetchTeacher } from "@/features/teachers/services/teachers.service";
import { useDeleteTeacher } from "@/features/teachers/hooks/useUpdateTeacher";
import { useVerifyTeacher } from "@/features/teachers/hooks/useVerifyTeacher";
import { formatSubjects } from "@/lib/subjects";
import WhatsAppTemplateMenu from "@/components/ui/WhatsAppTemplateMenu";
import {
  TEACHER_WHATSAPP_TEMPLATES,
  areaValue,
  jobTitleValue,
  stageValue,
  subjectValue,
  type WhatsAppPlaceholderValues,
} from "@/lib/whatsapp-templates";
import { availabilityLabel, formatDate, placeLabel, stageLabel } from "@/lib/format";
import MatchStatusBadge from "@/features/matching/components/MatchStatusBadge";
import TeacherCvSection from "./TeacherCvSection";

const jobTitle = (subject: string, stage: string | undefined, lang: "ar" | "en") =>
  [formatSubjects(subject, lang), stage ? stageLabel(stage, lang) : ""].filter(Boolean).join(" · ");

export default function TeacherDetailView() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const { t, lang } = useLang();
  const ar = lang === "ar";
  const del = useDeleteTeacher();
  const verify = useVerifyTeacher();

  const { data: teacher, isPending } = useQuery({ queryKey: ["teacher", id], queryFn: () => fetchTeacher(id) });

  if (isPending) return <p className="text-slate-400">{t.common.loading}</p>;
  if (!teacher) return <p className="text-slate-400">{ar ? "لم يُعثر على المدرس." : "Teacher not found."}</p>;

  const contextVacancy =
    teacher.matches.find((m) => m.status !== "Declined") ??
    teacher.matches[0] ??
    teacher.suggestions[0];
  const contextSubject = contextVacancy?.sublabel || teacher.subjects;
  const contextStage = contextVacancy?.stage || teacher.educationStage;
  const contextCity = contextVacancy?.city || teacher.city;
  const contextDistrict = contextVacancy ? (contextVacancy.district ?? null) : teacher.district;
  const waValues: WhatsAppPlaceholderValues = {
    teacher_name: teacher.fullName,
    sender_name: t.brand,
    school_name: contextVacancy?.label ?? "",
    subject: subjectValue(contextSubject, lang),
    stage: stageValue(contextStage, lang),
    area: areaValue(contextCity, contextDistrict, lang),
    vacancy_title: contextVacancy ? jobTitleValue(contextSubject, contextStage, lang) : "",
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-white">{teacher.fullName}</h1>
        <div className="flex flex-wrap gap-2">
          <WhatsAppTemplateMenu phone={teacher.phone} templates={TEACHER_WHATSAPP_TEMPLATES} values={waValues} />
          <Button variant="outline" disabled={verify.isPending} onClick={() => verify.mutate({ id: teacher.id, verified: !teacher.verified })}>
            {teacher.verified ? t.teachers.unverify : t.teachers.verify}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/teachers/${id}/edit`)}>{ar ? "تعديل" : "Edit"}</Button>
          <Button variant="ghost" onClick={() => { if (confirm(ar ? "حذف المدرس؟" : "Delete teacher?")) del.mutate(teacher.id, { onSuccess: () => router.push("/teachers") }); }}>
            {ar ? "حذف" : "Delete"}
          </Button>
        </div>
      </div>
      <GlassCard className="p-6">
        <dl className="grid gap-4 sm:grid-cols-2">
          <div><dt className="text-xs text-slate-400">{t.common.name}</dt><dd className="font-semibold">{teacher.fullName}</dd></div>
          <div><dt className="text-xs text-slate-400">{ar ? "الهاتف" : "Phone"}</dt><dd className="font-semibold break-all" dir="ltr">{teacher.phone}</dd></div>
          <div><dt className="text-xs text-slate-400">{ar ? "البريد الإلكتروني" : "Email"}</dt><dd className="font-semibold break-all" dir="ltr">{teacher.email ?? "—"}</dd></div>
          <div><dt className="text-xs text-slate-400">{t.common.subject}</dt><dd className="font-semibold">{formatSubjects(teacher.subjects, lang)}</dd></div>
          <div><dt className="text-xs text-slate-400">{t.common.stage}</dt><dd className="font-semibold">{stageLabel(teacher.educationStage, lang)}</dd></div>
          <div><dt className="text-xs text-slate-400">{t.common.location}</dt><dd className="font-semibold">{placeLabel(teacher.city, teacher.district, lang)}</dd></div>
          <div><dt className="text-xs text-slate-400">{t.common.available}</dt><dd className="font-semibold">{availabilityLabel(teacher.availability, lang)}</dd></div>
          <div><dt className="text-xs text-slate-400">{t.common.experience}</dt><dd className="font-semibold">{teacher.yearsExperience}</dd></div>
          <div><dt className="text-xs text-slate-400">{t.common.salary}</dt><dd className="font-semibold">{teacher.salaryMin ?? "—"} – {teacher.salaryMax ?? "—"}</dd></div>
          <div><dt className="text-xs text-slate-400">{t.common.status}</dt><dd className="font-semibold">{teacher.verified ? (ar ? "موثق" : "Verified") : (ar ? "قيد المراجعة" : "Pending")}</dd></div>
          <div><dt className="text-xs text-slate-400">{ar ? "تاريخ التسجيل" : "Registered"}</dt><dd className="font-semibold">{formatDate(teacher.createdAt, lang)}</dd></div>
        </dl>
      </GlassCard>

      <GlassCard className="p-6">
        <h2 className="mb-4 text-lg font-semibold text-white">{ar ? "السيرة الذاتية" : "CV"}</h2>
        <TeacherCvSection teacherId={teacher.id} cvUrl={teacher.cvUrl} />
      </GlassCard>

      <GlassCard className="p-6">
        <h2 className="mb-4 text-lg font-semibold text-white">{ar ? "التقديمات" : "Applications"}</h2>
        {teacher.matches.length === 0 ? (
          <p className="text-sm text-slate-400">{ar ? "لا توجد تقديمات." : "No applications yet."}</p>
        ) : (
          <div className="flex flex-col gap-3">
            {teacher.matches.map((m) => (
              <div key={m.id} className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <Link href={`/schools/${m.vacancyId}`} className="font-semibold text-white hover:text-teal-200">{m.label}</Link>
                  <p className="text-sm text-slate-200">{jobTitle(m.sublabel, m.stage, lang)}</p>
                  <p className="text-xs text-slate-400">{placeLabel(m.city, m.district, lang)}</p>
                  <p className="text-xs text-slate-500">
                    {ar ? "تاريخ التقديم:" : "Applied:"} {formatDate(m.createdAt, lang)}
                  </p>
                </div>
                <MatchStatusBadge status={m.status} />
              </div>
            ))}
          </div>
        )}
      </GlassCard>

      <GlassCard className="p-6">
        <h2 className="mb-4 text-lg font-semibold text-white">{ar ? "المطابقات" : "Matches"}</h2>
        {teacher.suggestions.length === 0 ? (
          <p className="text-sm text-slate-400">{ar ? "لا توجد وظائف متوافقة حالياً." : "No matching open jobs right now."}</p>
        ) : (
          <div className="flex flex-col gap-3">
            {teacher.suggestions.map((s) => (
              <div key={s.id} className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="font-semibold text-white">{s.label}</p>
                  <p className="text-sm text-slate-200">{jobTitle(s.sublabel, s.stage, lang)}</p>
                  <p className="text-xs text-slate-400">{placeLabel(s.city ?? "", s.district ?? null, lang)}</p>
                </div>
                <Link
                  href={`/schools/${s.id}`}
                  className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-teal-400/40 px-4 text-sm font-semibold text-teal-200 transition hover:bg-teal-400/10"
                >
                  {ar ? "فتح الوظيفة" : "Open job"}
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
