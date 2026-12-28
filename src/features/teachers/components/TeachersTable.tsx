"use client";

import React from "react";
import GlassCard from "@/components/ui/GlassCard";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLang } from "@/lib/i18n";
import ActionMenu from "@/components/ui/ActionMenu";
import { useDeleteTeacher } from "../hooks/useUpdateTeacher";
import { localName } from "@/lib/format";
import { formatSubjects } from "@/lib/subjects";
import type { TeacherRecord } from "../types";

type Props = {
  teachers: TeacherRecord[];
  onToggleVerified: (id: string, verified: boolean) => void;
  verifyingId?: string | null;
};

const whatsappHref = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return null;
  let normalized = digits;
  if (normalized.startsWith("00")) normalized = normalized.slice(2);
  if (normalized.startsWith("0")) normalized = "20" + normalized.slice(1);
  else if (!normalized.startsWith("20") && normalized.length === 10) normalized = "20" + normalized;
  return `https://wa.me/${normalized}`;
};

export default function TeachersTable({ teachers, onToggleVerified }: Props) {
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
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-white/5">
            <tr className={`text-xs uppercase tracking-[0.2em] text-slate-400 ${start}`}>
              <th className="px-6 py-4 font-medium">{t.common.name}</th>
              <th className="px-6 py-4 font-medium">{t.common.location}</th>
              <th className="px-6 py-4 font-medium">{t.common.subject}</th>
              <th className="px-6 py-4 font-medium">{t.common.contact}</th>
              <th className={`px-6 py-4 font-medium ${end}`}>{t.common.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {teachers.map((teacher) => {
              const wa = whatsappHref(teacher.phone);
              return (
                <tr key={teacher.id} onClick={(e) => openRow(teacher.id, e)} className="cursor-pointer transition hover:bg-white/5">
                  <td className="px-6 py-4">
                    <Link href={`/teachers/${teacher.id}`} className="font-semibold text-white hover:text-teal-200">
                      {teacher.fullName}
                    </Link>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-slate-200">{localName(teacher.city, lang)}</p>
                    {teacher.district && <p className="text-xs text-slate-400">{localName(teacher.district, lang)}</p>}
                  </td>
                  <td className="px-6 py-4 text-slate-200">{formatSubjects(teacher.subjects, lang)}</td>
                  <td className="px-6 py-4">
                    <p className="text-slate-300" dir="ltr">{teacher.phone}</p>
                    {teacher.email && <p className="break-all text-xs text-slate-400">{teacher.email}</p>}
                  </td>
                  <td className={`px-6 py-4 ${end}`}>
                    <ActionMenu
                      label={t.common.actions}
                      items={[
                        ...(wa ? [{ label: ar ? "فتح واتساب" : "Open WhatsApp", href: wa, external: true }] : []),
                        {
                          label: teacher.verified ? t.teachers.unverify : t.teachers.verify,
                          onClick: () => onToggleVerified(teacher.id, !teacher.verified),
                        },
                        { label: ar ? "تعديل" : "Edit", onClick: () => router.push(`/teachers/${teacher.id}/edit`) },
                        {
                          label: ar ? "حذف" : "Delete",
                          onClick: () => {
                            if (confirm(ar ? "حذف المدرس؟" : "Delete teacher?")) del.mutate(teacher.id);
                          },
                          tone: "danger",
                        },
                      ]}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </GlassCard>
  );
}
