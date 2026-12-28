"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { GitMerge } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import { useLang } from "@/lib/i18n";
import { formatDate, placeLabel, schoolTypeLabel } from "@/lib/format";
import type { MergeGroup } from "../server/merge";

/** Read-only view for /institutions/duplicates. Merging happens on /institutions/merge. */
export default function DuplicatesView() {
  const { lang } = useLang();
  const ar = lang === "ar";

  const { data: groups = [], isPending } = useQuery({
    queryKey: ["institutions", "merge-preview"],
    queryFn: async () => {
      const res = await fetch("/api/institutions/merge");
      if (!res.ok) throw new Error("Failed to load preview");
      const data = await res.json();
      return data.groups as MergeGroup[];
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">{ar ? "المؤسسات المكررة" : "Duplicate institutions"}</h1>
          <p className="mt-1.5 max-w-3xl text-sm text-slate-400">
            {ar
              ? "المعاينة بتجمع النسخ المكررة وتحتفظ بالنسخة اللي عليها وظائف أكتر. لتنفيذ الدمج روح صفحة دمج المؤسسات."
              : "Preview groups duplicates and keeps the copy with the most vacancies. Go to Merge institutions to run a merge."}
          </p>
        </div>
        <Link
          href="/institutions/merge"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-teal-400/40 px-4 text-sm font-semibold text-teal-200 transition hover:bg-teal-400/10"
        >
          <GitMerge className="h-4 w-4" aria-hidden="true" />
          {ar ? "دمج المؤسسات" : "Merge institutions"}
        </Link>
      </div>

      {isPending && <p className="text-slate-400">{ar ? "جارٍ التحميل…" : "Loading…"}</p>}
      {!isPending && groups.length === 0 && (
        <GlassCard className="p-6 text-sm text-slate-400">
          {ar ? "لا توجد مؤسسات مكررة حالياً." : "No duplicate institutions found."}
        </GlassCard>
      )}

      {groups.map((group) => {
        const kept = group.schools.find((s) => s.id === group.keepId)!;
        return (
          <GlassCard key={group.key} className="p-6">
            <h2 className="text-lg font-semibold text-white">{kept.name}</h2>
            <p className="mt-1 text-xs text-slate-400">
              {ar
                ? `النسخة المقترح الاحتفاظ بها (${kept.vacancies} وظيفة) · ${group.duplicateIds.length} نسخة مكررة`
                : `Suggested copy to keep (${kept.vacancies} vacancies) · ${group.duplicateIds.length} duplicate(s)`}
            </p>
            <div className="mt-4 flex flex-col gap-2">
              {group.schools.map((school) => {
                const isKeep = school.id === group.keepId;
                return (
                  <div
                    key={school.id}
                    className={`flex flex-col gap-2 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                      isKeep ? "border-teal-400/40 bg-teal-400/[0.07]" : "border-rose-400/20 bg-rose-500/[0.04]"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link href={`/institutions/${school.id}`} className="font-semibold text-white hover:text-teal-200">
                          {school.name}
                        </Link>
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${isKeep ? "bg-teal-400/20 text-teal-200" : "bg-rose-400/20 text-rose-200"}`}>
                          {isKeep ? (ar ? "سيُحتفظ بها" : "Keep") : ar ? "مكرر" : "Duplicate"}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400">
                        {schoolTypeLabel(school.type, lang)} · {placeLabel(school.city, null, lang)} · {formatDate(school.createdAt, lang)}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-semibold text-slate-200">
                      {school.vacancies} {ar ? "وظيفة" : "vacancies"} · {school.matches} {ar ? "مطابقة" : "matches"}
                    </p>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        );
      })}
    </div>
  );
}
