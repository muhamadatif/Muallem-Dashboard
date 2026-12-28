"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import Button from "@/components/ui/Button";
import GlassCard from "@/components/ui/GlassCard";
import { useLang } from "@/lib/i18n";
import { fetchVacancies } from "@/features/schools/services/vacancies.service";
import { useDeleteSchoolRequest } from "@/features/schools/hooks/useUpdateSchoolRequest";
import VacancyMatchesPanel from "@/features/matching/components/VacancyMatchesPanel";
import { formatSubjects } from "@/lib/subjects";
import { formatDate, formatSalary, schoolTypeLabel, stageLabel } from "@/lib/format";
import { whatsappHref } from "@/lib/whatsapp";
import { useVacancyMatches } from "@/features/matching/hooks/useVacancyMatches";
import WhatsAppTemplateMenu from "@/components/ui/WhatsAppTemplateMenu";
import {
  areaValue,
  jobTitleValue,
  stageValue,
  subjectValue,
  type WhatsAppPlaceholderValues,
} from "@/lib/whatsapp-templates";
import type { VacancyRecord } from "@/features/schools/types";

export default function SchoolDetailView() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const { t, lang } = useLang();
  const ar = lang === "ar";
  const [matchesOpen, setMatchesOpen] = useState(false);
  const del = useDeleteSchoolRequest();

  const { data: vacancies, isPending } = useQuery({ queryKey: ["vacancies"], queryFn: () => fetchVacancies({ governorate: "", district: "", stage: "", subject: "", schoolType: "", status: "", q: "", applicantType: "" }) });
  const vacancy = (vacancies ?? []).find((x) => x.id === id) as VacancyRecord | undefined;
  const { data: vacancyMatches } = useVacancyMatches(vacancy?.id ?? null);

  if (isPending) return <p className="text-slate-400">{t.common.loading}</p>;
  if (!vacancy) return <p className="text-slate-400">{ar ? "لم يُعثر على الطلب." : "Request not found."}</p>;

  const wa = whatsappHref(vacancy.school.phone);
  const waValues: WhatsAppPlaceholderValues = {
    school_name: vacancy.school.name,
    sender_name: t.whatsapp.senderFallback,
    subject: subjectValue(vacancy.subject, lang),
    stage: stageValue(vacancy.educationStage, lang),
    area: areaValue(vacancy.school.city, vacancy.school.district, lang) || (vacancy.location ?? ""),
    vacancy_title: jobTitleValue(vacancy.subject, vacancy.educationStage, lang),
    count: vacancyMatches ? vacancyMatches.matching.length : undefined,
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-white"><Link href={`/institutions/${vacancy.school.id}`} className="hover:text-teal-200">{vacancy.school.name}</Link></h1>
        <div className="flex flex-wrap gap-2">
          <WhatsAppTemplateMenu phone={vacancy.school.phone} audience="school" values={waValues} />
          <Button variant="outline" onClick={() => setMatchesOpen(true)}>{ar ? "المطابقات" : "Matches"}</Button>
          <Button variant="outline" onClick={() => router.push(`/requests/${id}/edit`)}>{ar ? "تعديل" : "Edit"}</Button>
          <Button variant="ghost" onClick={() => { if (confirm(ar ? "حذف الطلب؟" : "Delete request?")) del.mutate(vacancy.id, { onSuccess: () => router.push("/requests") }); }}>
            {ar ? "حذف" : "Delete"}
          </Button>
        </div>
      </div>
      <GlassCard className="p-6">
        <dl className="grid gap-4 sm:grid-cols-2">
          <div><dt className="text-xs text-slate-400">{ar ? "المؤسسة" : "Institution"}</dt><dd className="font-semibold">{vacancy.school.name}</dd></div>
          <div><dt className="text-xs text-slate-400">{ar ? "نوع الطلب" : "Request type"}</dt><dd className="font-semibold">{vacancy.school.applicantType === "individual" ? (ar ? "ولي أمر / طلب منزلي" : "Parent / Home tutoring") : (ar ? "مؤسسة تعليمية" : "Educational institution")}</dd></div>
          <div><dt className="text-xs text-slate-400">{ar ? "نوع المؤسسة" : "Institution type"}</dt><dd className="font-semibold">{schoolTypeLabel(vacancy.school.type, lang)}</dd></div>
          <div><dt className="text-xs text-slate-400">{ar ? "المسؤول" : "Contact"}</dt><dd className="font-semibold">{vacancy.school.contactPerson ?? "—"}</dd></div>
          <div>
            <dt className="text-xs text-slate-400">{ar ? "الهاتف" : "Phone"}</dt>
            <dd className="flex flex-wrap items-center gap-2 font-semibold" dir="ltr">
              <span>{vacancy.school.phone}</span>
              {wa && <a href={wa} target="_blank" rel="noreferrer" className="text-xs text-teal-300 hover:underline">{ar ? "واتساب" : "WhatsApp"}</a>}
            </dd>
          </div>
          <div><dt className="text-xs text-slate-400">{ar ? "البريد الإلكتروني" : "Email"}</dt><dd className="font-semibold" dir="ltr">{vacancy.school.email ?? "—"}</dd></div>
          <div><dt className="text-xs text-slate-400">{ar ? "المكان" : "Location"}</dt><dd className="font-semibold">{vacancy.school.city} · {vacancy.school.district ?? ""}</dd></div>
          <div><dt className="text-xs text-slate-400">{t.common.subject}</dt><dd className="font-semibold">{formatSubjects(vacancy.subject, lang)}</dd></div>
          <div><dt className="text-xs text-slate-400">{t.common.stage}</dt><dd className="font-semibold">{stageLabel(vacancy.educationStage, lang)}</dd></div>
          <div><dt className="text-xs text-slate-400">{ar ? "الصف / المستوى" : "Level"}</dt><dd className="font-semibold">{vacancy.level ?? "—"}</dd></div>
          <div><dt className="text-xs text-slate-400">{ar ? "العنوان" : "Address"}</dt><dd className="font-semibold">{vacancy.location}</dd></div>
          {vacancy.description && <div><dt className="text-xs text-slate-400">{ar ? "الوصف" : "Description"}</dt><dd className="font-semibold">{vacancy.description}</dd></div>}
          {vacancy.requirements && <div><dt className="text-xs text-slate-400">{ar ? "المتطلبات" : "Requirements"}</dt><dd className="font-semibold">{vacancy.requirements}</dd></div>}
          {vacancy.workingHours && <div><dt className="text-xs text-slate-400">{ar ? "ساعات العمل" : "Working hours"}</dt><dd className="font-semibold">{vacancy.workingHours}</dd></div>}
          <div><dt className="text-xs text-slate-400">{t.common.salary}</dt><dd className="font-semibold break-words">{formatSalary(vacancy.salaryMin, vacancy.salaryMax, lang)}</dd></div>
          <div><dt className="text-xs text-slate-400">{ar ? "الحالة" : "Status"}</dt><dd className="font-semibold">{vacancy.status === "Open" ? t.open : t.closed}</dd></div>
          {vacancy.startDate && <div><dt className="text-xs text-slate-400">{ar ? "تاريخ البدء" : "Start date"}</dt><dd className="font-semibold">{formatDate(vacancy.startDate, lang)}</dd></div>}
          <div><dt className="text-xs text-slate-400">{t.common.posted}</dt><dd className="font-semibold">{formatDate(vacancy.createdAt, lang)}</dd></div>
          {vacancy.school.freeHireUsed && <div><dt className="text-xs text-slate-400">{ar ? "توظيف مجاني" : "Free hire"}</dt><dd className="font-semibold">{ar ? "مستخدم" : "Used"} {vacancy.school.freeHireDate ? `(${formatDate(vacancy.school.freeHireDate, lang)})` : ""}</dd></div>}
        </dl>
      </GlassCard>
      <VacancyMatchesPanel open={matchesOpen} onClose={() => setMatchesOpen(false)} vacancyId={vacancy.id} vacancySubject={vacancy.subject} />
    </div>
  );
}
