"use client";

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
import { stageLabel } from "@/lib/format";
import { formatSalary } from "@/lib/format";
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

  if (isPending) return <p className="text-slate-400">{t.common.loading}</p>;
  if (!vacancy) return <p className="text-slate-400">{ar ? "لم يُعثر على الطلب." : "Request not found."}</p>;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-white">{vacancy.school.name}</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setMatchesOpen(true)}>{ar ? "المطابقات" : "Matches"}</Button>
          <Button variant="outline" onClick={() => router.push(`/schools/${id}/edit`)}>{ar ? "تعديل" : "Edit"}</Button>
          <Button variant="ghost" onClick={() => { if (confirm(ar ? "حذف الطلب؟" : "Delete request?")) del.mutate(vacancy.id, { onSuccess: () => router.push("/schools") }); }}>
            {ar ? "حذف" : "Delete"}
          </Button>
        </div>
      </div>
      <GlassCard className="p-6">
        <dl className="grid gap-4 sm:grid-cols-2">
          <div><dt className="text-xs text-slate-400">{ar ? "المؤسسة" : "Institution"}</dt><dd className="font-semibold">{vacancy.school.name}</dd></div>
          <div><dt className="text-xs text-slate-400">{ar ? "المسؤول" : "Contact"}</dt><dd className="font-semibold">{vacancy.school.contactPerson ?? "—"}</dd></div>
          <div><dt className="text-xs text-slate-400">{ar ? "الهاتف" : "Phone"}</dt><dd className="font-semibold" dir="ltr">{vacancy.school.phone}</dd></div>
          <div><dt className="text-xs text-slate-400">{ar ? "المكان" : "Location"}</dt><dd className="font-semibold">{vacancy.school.city} · {vacancy.school.district ?? ""}</dd></div>
          <div><dt className="text-xs text-slate-400">{t.common.subject}</dt><dd className="font-semibold">{formatSubjects(vacancy.subject, lang)}</dd></div>
          <div><dt className="text-xs text-slate-400">{t.common.stage}</dt><dd className="font-semibold">{stageLabel(vacancy.educationStage, lang)}</dd></div>
          <div><dt className="text-xs text-slate-400">{t.common.status}</dt><dd className="font-semibold">{vacancy.status}</dd></div>
          <div><dt className="text-xs text-slate-400">{t.common.salary}</dt><dd className="font-semibold">{formatSalary(vacancy.salaryMin, vacancy.salaryMax, lang)}</dd></div>
        </dl>
      </GlassCard>
      <VacancyMatchesPanel open={matchesOpen} onClose={() => setMatchesOpen(false)} vacancyId={vacancy.id} vacancySubject={vacancy.subject} />
    </div>
  );
}
