import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import Badge from "@/components/ui/Badge";
import { useLang } from "@/lib/i18n";
import { formatDate, localName } from "@/lib/format";
import { formatSubjects } from "@/lib/subjects";
import type { RecentVacancy } from "../types";

export default function RecentVacancies({ vacancies }: { vacancies: RecentVacancy[] }) {
  const { t, lang } = useLang();
  return (
    <GlassCard className="flex flex-col gap-4 p-5 sm:p-6">
      <div className="flex min-w-0 items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-white">{t.overview.newestVacancies}</h2>
        <Link href="/requests" className="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-lg px-2 text-sm text-teal-200 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400/60">
          {t.common.viewAll} <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>
      {vacancies.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-400">{t.overview.noVacancies}</p>
      ) : (
        <ul className="flex min-w-0 flex-col divide-y divide-white/5">
          {vacancies.map((v) => (
            <li key={v.id} className="flex min-w-0 items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-100">{v.schoolName}</p>
                <p className="truncate text-xs text-slate-400">
                  {formatSubjects(v.subject, lang)} · {localName(v.city, lang)}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <Badge tone={v.status === "Open" ? "teal" : "slate"}>{v.status === "Open" ? t.open : t.closed}</Badge>
                <span className="text-xs text-slate-500">{formatDate(v.createdAt, lang)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </GlassCard>
  );
}
