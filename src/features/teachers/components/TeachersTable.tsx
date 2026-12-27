"use client";

import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import Button from "@/components/ui/Button";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLang } from "@/lib/i18n";
import ActionMenu from "@/components/ui/ActionMenu";
import { useUpdateTeacher, useDeleteTeacher } from "../hooks/useUpdateTeacher";
import { availabilityLabel, formatDate, localName, stageLabel } from "@/lib/format";
import { formatSubjects } from "@/lib/subjects";
import type { TeacherRecord } from "../types";

type Props = {
  teachers: TeacherRecord[];
  onToggleVerified: (id: string, verified: boolean) => void;
  verifyingId?: string | null;
};

export default function TeachersTable({ teachers, onToggleVerified, verifyingId }: Props) {
  const { t, lang } = useLang();
  const ar = lang === "ar";
  const router = useRouter();
  const del = useDeleteTeacher();
  const start = lang === "ar" ? "text-right" : "text-left";
  const end = lang === "ar" ? "text-left" : "text-right";

  const openRow = (id: string, event: React.MouseEvent) => {
    const target = event.target as HTMLElement;
    if (target.closest("button, a, input, select, [role='combobox'], [role='listbox']")) return;
    router.push(`/teachers/${id}`);
  };

  return (
    <GlassCard className="overflow-hidden p-0">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] text-sm">
          <thead className="bg-white/5">
            <tr className={`text-xs uppercase tracking-[0.2em] text-slate-400 ${start}`}>
              <th className="px-6 py-4 font-medium">{t.common.name}</th>
              <th className="px-6 py-4 font-medium">{t.common.contact}</th>
              <th className="px-6 py-4 font-medium">{t.common.location}</th>
              <th className="px-6 py-4 font-medium">{t.common.subject} / {t.common.stage}</th>
              <th className="px-6 py-4 font-medium">{ar ? "السيرة" : "CV"}</th>
              <th className="px-6 py-4 font-medium">{t.common.experience}</th>
              <th className="px-6 py-4 font-medium">{t.common.available}</th>
              <th className="px-6 py-4 font-medium">{t.common.status}</th>
              <th className={`px-6 py-4 font-medium ${end}`}>{t.common.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {teachers.map((teacher) => (
              <tr key={teacher.id} onClick={(e) => openRow(teacher.id, e)} className="cursor-pointer transition hover:bg-white/5">
                <td className="px-6 py-4">
                  <Link href={`/teachers/${teacher.id}`} className="font-semibold text-white hover:text-teal-200">{teacher.fullName}</Link>
                  <p className="text-xs text-slate-400">
                    {t.common.submitted} {formatDate(teacher.createdAt, lang)}
                  </p>
                </td>
                <td className="px-6 py-4">
                  <p className="text-slate-300">{teacher.phone}</p>
                  {teacher.email && <p className="break-all text-xs text-slate-400">{teacher.email}</p>}
                </td>
                <td className="px-6 py-4">
                  <p className="text-slate-200">{localName(teacher.city, lang)}</p>
                  {teacher.district && <p className="text-xs text-slate-400">{localName(teacher.district, lang)}</p>}
                </td>
                <td className="px-6 py-4">
                  <p className="text-slate-200">{formatSubjects(teacher.subjects, lang)}</p>
                  <p className="text-xs text-slate-400">{stageLabel(teacher.educationStage, lang)}</p>
                </td>
                <td className="px-6 py-4">
                  {teacher.cvUrl ? (
                    <a href={`/api/teachers/${teacher.id}/cv`} className="text-xs font-medium text-teal-200 hover:underline" target="_blank" rel="noreferrer">
                      {ar ? "عرض" : "View"}
                    </a>
                  ) : (
                    <span className="text-xs text-slate-500">—</span>
                  )}
                </td>
                <td className="px-6 py-4 text-slate-300">{teacher.yearsExperience} {t.common.yrs}</td>
                <td className="px-6 py-4 text-slate-300">{availabilityLabel(teacher.availability, lang)}</td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ${teacher.verified ? "bg-emerald-400/10 text-emerald-300" : "bg-amber-400/10 text-amber-200"}`}>
                    {teacher.verified ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                    {teacher.verified ? t.teachers.verifiedBadge : t.teachers.pendingBadge}
                  </span>
                </td>
                <td className={`px-6 py-4 ${end}`}>
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      variant={teacher.verified ? "ghost" : "primary"}
                      onClick={() => onToggleVerified(teacher.id, !teacher.verified)}
                      disabled={verifyingId === teacher.id}
                      className="h-9 px-3 text-xs"
                    >
                      {teacher.verified ? t.teachers.unverify : t.teachers.verify}
                    </Button>
                    <ActionMenu
                      label={t.common.actions}
                      items={[
                        { label: ar ? "تعديل" : "Edit", onClick: () => router.push(`/teachers/${teacher.id}/edit`) },
                        { label: ar ? "حذف" : "Delete", onClick: () => { if (confirm(ar ? "حذف المدرس؟" : "Delete teacher?")) del.mutate(teacher.id); }, tone: "danger" },
                      ]}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </GlassCard>
  );
}
