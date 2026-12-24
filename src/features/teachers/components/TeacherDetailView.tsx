"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import Button from "@/components/ui/Button";
import GlassCard from "@/components/ui/GlassCard";
import { useLang } from "@/lib/i18n";
import { fetchTeachers } from "@/features/teachers/services/teachers.service";
import TeacherFormDialog from "@/features/teachers/components/TeacherFormDialog";
import { useDeleteTeacher } from "@/features/teachers/hooks/useUpdateTeacher";
import type { TeacherRecord } from "@/features/teachers/types";

export default function TeacherDetailView() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const { t, lang } = useLang();
  const ar = lang === "ar";
  const [editing, setEditing] = useState(false);
  const del = useDeleteTeacher();

  const { data: teachers, isPending } = useQuery({ queryKey: ["teachers"], queryFn: () => fetchTeachers({ governorate: "", district: "", stage: "", subject: "", availability: "", verified: "", q: "" }) });
  const teacher = (teachers ?? []).find((x) => x.id === id) as TeacherRecord | undefined;

  if (isPending) return <p className="text-slate-400">{t.common.loading}</p>;
  if (!teacher) return <p className="text-slate-400">{ar ? "لم يُعثر على المدرس." : "Teacher not found."}</p>;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-white">{teacher.fullName}</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setEditing(true)}>{ar ? "تعديل" : "Edit"}</Button>
          <Button variant="ghost" onClick={() => { if (confirm(ar ? "حذف المدرس؟" : "Delete teacher?")) del.mutate(teacher.id, { onSuccess: () => router.push("/teachers") }); }}>
            {ar ? "حذف" : "Delete"}
          </Button>
        </div>
      </div>
      <GlassCard className="p-6">
        <dl className="grid gap-4 sm:grid-cols-2">
          <div><dt className="text-xs text-slate-400">{t.common.name}</dt><dd className="font-semibold">{teacher.fullName}</dd></div>
          <div><dt className="text-xs text-slate-400">{t.common.contact}</dt><dd className="font-semibold" dir="ltr">{teacher.phone}</dd></div>
          <div><dt className="text-xs text-slate-400">{t.common.subject}</dt><dd className="font-semibold">{teacher.subjects}</dd></div>
          <div><dt className="text-xs text-slate-400">{t.common.stage}</dt><dd className="font-semibold">{teacher.educationStage}</dd></div>
          <div><dt className="text-xs text-slate-400">{t.common.location}</dt><dd className="font-semibold">{teacher.city} · {teacher.district ?? ""}</dd></div>
          <div><dt className="text-xs text-slate-400">{t.common.available}</dt><dd className="font-semibold">{teacher.availability}</dd></div>
          <div><dt className="text-xs text-slate-400">{t.common.experience}</dt><dd className="font-semibold">{teacher.yearsExperience}</dd></div>
          <div><dt className="text-xs text-slate-400">{t.common.salary}</dt><dd className="font-semibold">{teacher.salaryMin ?? "—"} – {teacher.salaryMax ?? "—"}</dd></div>
          <div><dt className="text-xs text-slate-400">{t.common.status}</dt><dd className="font-semibold">{teacher.verified ? (ar ? "موثق" : "Verified") : (ar ? "قيد المراجعة" : "Pending")}</dd></div>
        </dl>
      </GlassCard>
      <TeacherFormDialog open={editing} onClose={() => setEditing(false)} teacher={teacher} />
    </div>
  );
}
