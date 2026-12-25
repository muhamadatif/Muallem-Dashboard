"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import GlassCard from "@/components/ui/GlassCard";
import { useLang } from "@/lib/i18n";
import { fetchTeacher } from "@/features/teachers/services/teachers.service";
import { useDeleteTeacher } from "@/features/teachers/hooks/useUpdateTeacher";
import { formatSubjects } from "@/lib/subjects";
import { availabilityLabel, placeLabel, stageLabel } from "@/lib/format";
import MatchStatusBadge from "@/features/matching/components/MatchStatusBadge";
import Link from "next/link";
import type { TeacherRecord } from "@/features/teachers/types";

export default function TeacherDetailView() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const { t, lang } = useLang();
  const ar = lang === "ar";
  const del = useDeleteTeacher();

  const { data: teacher, isPending } = useQuery({ queryKey: ["teacher", id], queryFn: () => fetchTeacher(id) });

  if (isPending) return <p className="text-slate-400">{t.common.loading}</p>;
  if (!teacher) return <p className="text-slate-400">{ar ? "لم يُعثر على المدرس." : "Teacher not found."}</p>;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-white">{teacher.fullName}</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.push(`/teachers/${id}/edit`)}>{ar ? "تعديل" : "Edit"}</Button>
          <Button variant="ghost" onClick={() => { if (confirm(ar ? "حذف المدرس؟" : "Delete teacher?")) del.mutate(teacher.id, { onSuccess: () => router.push("/teachers") }); }}>
            {ar ? "حذف" : "Delete"}
          </Button>
        </div>
      </div>
      <GlassCard className="p-6">
        <dl className="grid gap-4 sm:grid-cols-2">
          <div><dt className="text-xs text-slate-400">{t.common.name}</dt><dd className="font-semibold">{teacher.fullName}</dd></div>
          <div><dt className="text-xs text-slate-400">{t.common.contact}</dt><dd className="font-semibold" dir="ltr">{teacher.phone}</dd></div>
          <div><dt className="text-xs text-slate-400">{t.common.subject}</dt><dd className="font-semibold">{formatSubjects(teacher.subjects, lang)}</dd></div>
          <div><dt className="text-xs text-slate-400">{t.common.stage}</dt><dd className="font-semibold">{stageLabel(teacher.educationStage, lang)}</dd></div>
          <div><dt className="text-xs text-slate-400">{t.common.location}</dt><dd className="font-semibold">{teacher.city} · {teacher.district ?? ""}</dd></div>
          <div><dt className="text-xs text-slate-400">{t.common.available}</dt><dd className="font-semibold">{availabilityLabel(teacher.availability, lang)}</dd></div>
          {teacher.cvUrl && (
            <div><dt className="text-xs text-slate-400">{ar ? "السيرة الذاتية" : "CV"}</dt><dd className="font-semibold"><a href={`/api/teachers/${teacher.id}/cv`} target="_blank" rel="noreferrer" className="text-teal-200 hover:underline">{ar ? "عرض / تحميل" : "View / download"}</a></dd></div>
          )}
          <div><dt className="text-xs text-slate-400">{t.common.experience}</dt><dd className="font-semibold">{teacher.yearsExperience}</dd></div>
          <div><dt className="text-xs text-slate-400">{t.common.salary}</dt><dd className="font-semibold">{teacher.salaryMin ?? "—"} – {teacher.salaryMax ?? "—"}</dd></div>
          <div><dt className="text-xs text-slate-400">{t.common.status}</dt><dd className="font-semibold">{teacher.verified ? (ar ? "موثق" : "Verified") : (ar ? "قيد المراجعة" : "Pending")}</dd></div>
        </dl>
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
                  <p className="text-xs text-slate-400">{formatSubjects(m.sublabel, lang)}</p>
                  <p className="text-xs text-slate-400">{placeLabel(m.city, m.district, lang)}</p>
                  <p className="text-xs text-slate-500">{new Date(m.createdAt).toLocaleDateString(lang === "ar" ? "ar-EG" : "en-GB", { day: "numeric", month: "short", year: "numeric" })}</p>
                </div>
                <MatchStatusBadge status={m.status} />
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
