"use client";

import { motion } from "framer-motion";
import GlassCard from "@/components/ui/GlassCard";
import { useLang } from "@/lib/i18n";
import type { DailySubmission } from "../types";

type Props = { days: DailySubmission[] };

export default function SubmissionsChart({ days }: Props) {
  const { t, lang } = useLang();
  const r = t.reports;
  const formatDay = (date: string) =>
    new Date(`${date}T00:00:00Z`).toLocaleDateString(lang === "ar" ? "ar-EG" : "en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  const max = Math.max(1, ...days.map((d) => d.teachers + d.vacancies));
  const totalTeachers = days.reduce((s, d) => s + d.teachers, 0);
  const totalVacancies = days.reduce((s, d) => s + d.vacancies, 0);

  return (
    <GlassCard className="flex flex-col gap-5 p-5 sm:p-6 xl:col-span-2">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-white">{r.submissions}</h2>
          <p className="text-sm text-slate-400">{r.submissionsDesc}</p>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-300">
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm bg-teal-400" aria-hidden="true" /> {r.teachersLegend} ({totalTeachers})
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" aria-hidden="true" /> {r.vacanciesLegend} ({totalVacancies})
          </span>
        </div>
      </div>

      <div role="img" aria-label={r.chartAria} className="flex h-56 items-end gap-2">
        {days.map((day, index) => {
          const total = day.teachers + day.vacancies;
          const heightPct = (total / max) * 100;
          return (
            <div key={day.date} className="group flex h-full min-w-0 flex-1 flex-col justify-end gap-2" title={`${formatDay(day.date)} — ${r.teachersLegend}: ${day.teachers}, ${r.vacanciesLegend}: ${day.vacancies}`}>
              <div className="flex h-full flex-col justify-end overflow-hidden rounded-t-lg bg-white/[0.03] transition group-hover:bg-white/[0.06]">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${heightPct}%` }}
                  transition={{ duration: 0.7, delay: index * 0.03, ease: [0.22, 1, 0.36, 1] }}
                  className="flex w-full flex-col-reverse overflow-hidden rounded-t-lg"
                  style={{ minHeight: total > 0 ? 6 : 0 }}
                >
                  <div className="w-full bg-teal-400" style={{ height: `${total ? (day.teachers / total) * 100 : 0}%` }} />
                  <div className="w-full bg-amber-400" style={{ height: `${total ? (day.vacancies / total) * 100 : 0}%` }} />
                </motion.div>
              </div>
              <span className="truncate text-center text-[10px] text-slate-500 sm:text-xs">
                {new Date(`${day.date}T00:00:00Z`).getUTCDate()}
              </span>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}
