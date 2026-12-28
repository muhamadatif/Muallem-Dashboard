import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import Badge from "@/components/ui/Badge";
import { useLang } from "@/lib/i18n";
import { formatDate, initials, localName, stageLabel } from "@/lib/format";
import { formatSubjects } from "@/lib/subjects";
import type { RecentTeacher } from "../types";

export default function RecentTeachers({ teachers }: { teachers: RecentTeacher[] }) {
  const { t, lang } = useLang();
  return (
    <GlassCard className="flex flex-col gap-4 p-5 sm:p-6">
      <div className="flex min-w-0 items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-white">{t.overview.newestTeachers}</h2>
        <Link href="/teachers" className="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-lg px-2 text-sm text-teal-200 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400/60">
          {t.common.viewAll} <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>
      {teachers.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-400">{t.overview.noTeachers}</p>
      ) : (
        <ul className="flex min-w-0 flex-col divide-y divide-white/5">
          {teachers.map((teacher) => (
            <li key={teacher.id} className="flex min-w-0 items-center gap-3 py-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400/80 to-teal-700 text-xs font-bold text-white">
                {initials(teacher.fullName)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-100">{teacher.fullName}</p>
                <p className="truncate text-xs text-slate-400">
                  {formatSubjects(teacher.subjects, lang)} · {stageLabel(teacher.educationStage, lang)} · {localName(teacher.city, lang)}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <Badge tone={teacher.verified ? "emerald" : "amber"}>{teacher.verified ? t.verified : t.pending}</Badge>
                <span className="text-xs text-slate-500">{formatDate(teacher.createdAt, lang)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </GlassCard>
  );
}
