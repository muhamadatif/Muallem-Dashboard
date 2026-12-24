"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import Button from "@/components/ui/Button";
import Link from "next/link";
import { useLang } from "@/lib/i18n";
import { formatDate, placeLabel, schoolTypeLabel, stageLabel } from "@/lib/format";
import { formatSubjects } from "@/lib/subjects";
import type { VacancyRecord } from "../types";

type Props = {
  vacancies: VacancyRecord[];
  onToggleStatus: (id: string, status: "Open" | "Closed") => void;
  togglingId?: string | null;
};

export default function VacanciesTable({ vacancies, onToggleStatus, togglingId }: Props) {
  const { t, lang } = useLang();
  const start = lang === "ar" ? "text-right" : "text-left";
  const end = lang === "ar" ? "text-left" : "text-right";

  return (
    <GlassCard className="overflow-hidden p-0">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] text-sm">
          <thead className="bg-white/5">
            <tr className={`text-xs uppercase tracking-[0.2em] text-slate-400 ${start}`}>
              <th className="px-6 py-4 font-medium">{t.common.institution}</th>
              <th className="px-6 py-4 font-medium">{t.common.contact}</th>
              <th className="px-6 py-4 font-medium">{t.common.location}</th>
              <th className="px-6 py-4 font-medium">{t.common.needed}</th>
              <th className="px-6 py-4 font-medium">{t.common.salary}</th>
              <th className="px-6 py-4 font-medium">{t.common.status}</th>
              <th className={`px-6 py-4 font-medium ${end}`}>{t.common.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {vacancies.map((vacancy) => {
              const isOpen = vacancy.status === "Open";
              const isParent = vacancy.school.applicantType === "individual";
              return (
                <tr key={vacancy.id} className="transition hover:bg-white/5">
                  <td className="px-6 py-4">
                    <Link href={`/schools/${vacancy.id}`} className="font-semibold text-white hover:text-teal-200">{vacancy.school.name}</Link>
                    <p className="text-xs text-slate-400">
                      {isParent ? t.common.parentTutoring : schoolTypeLabel(vacancy.school.type, lang)} · {formatDate(vacancy.createdAt, lang)}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-slate-300">{vacancy.school.phone}</p>
                    {vacancy.school.email && <p className="text-xs text-slate-400">{vacancy.school.email}</p>}
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-slate-200">{placeLabel(vacancy.school.city, vacancy.school.district, lang)}</p>
                    <p className="text-xs text-slate-400">{vacancy.location}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-slate-200">{formatSubjects(vacancy.subject, lang)}</p>
                    <p className="text-xs text-slate-400">{stageLabel(vacancy.educationStage, lang)}</p>
                  </td>
                  <td className="px-6 py-4 text-slate-300">
                    {vacancy.salaryMin || vacancy.salaryMax
                      ? `${vacancy.salaryMin ?? "—"} - ${vacancy.salaryMax ?? "—"}`
                      : t.common.negotiable}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ${isOpen ? "bg-emerald-400/10 text-emerald-300" : "bg-slate-400/10 text-slate-300"}`}>
                      {isOpen ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                      {isOpen ? t.open : t.closed}
                    </span>
                  </td>
                  <td className={`px-6 py-4 ${end}`}>
                    <Button
                      variant={isOpen ? "ghost" : "primary"}
                      onClick={() => onToggleStatus(vacancy.id, isOpen ? "Closed" : "Open")}
                      disabled={togglingId === vacancy.id}
                      className="h-9 px-3 text-xs"
                    >
                      {isOpen ? t.requests.close : t.requests.reopen}
                    </Button>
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
