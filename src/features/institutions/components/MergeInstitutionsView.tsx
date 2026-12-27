"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2, GitMerge } from "lucide-react";
import Button from "@/components/ui/Button";
import GlassCard from "@/components/ui/GlassCard";
import { useLang } from "@/lib/i18n";
import { formatDate, placeLabel, schoolTypeLabel } from "@/lib/format";
import type { MergeGroup } from "../server/merge";

export default function MergeInstitutionsView() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const queryClient = useQueryClient();
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  const { data: groups = [], isPending, refetch } = useQuery({
    queryKey: ["institutions", "merge-preview"],
    queryFn: async () => {
      const res = await fetch("/api/institutions/merge");
      if (!res.ok) throw new Error("Failed to load preview");
      const data = await res.json();
      return data.groups as MergeGroup[];
    },
  });

  const runMerge = useCallback(
    async (group: MergeGroup) => {
      if (
        !confirm(
          ar
            ? `دمج ${group.duplicateIds.length} نسخة مكررة في «${group.schools.find((s) => s.id === group.keepId)?.name}» ونقل كل الوظائف؟`
            : `Merge ${group.duplicateIds.length} duplicate(s) into "${group.schools.find((s) => s.id === group.keepId)?.name}" and move all vacancies?`,
        )
      ) {
        return;
      }
      setBusyKey(group.key);
      setError("");
      setDone("");
      try {
        const res = await fetch("/api/institutions/merge", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ keepId: group.keepId, duplicateIds: group.duplicateIds }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Merge failed");
        await Promise.all([
          refetch(),
          ...["institutions", "vacancies", "matches", "overview", "reports", "teachers"].map((key) =>
            queryClient.invalidateQueries({ queryKey: [key] }),
          ),
        ]);
        setDone(
          ar
            ? `تم الدمج: نُقلت ${data.vacanciesMoved} وظيفة وحُذفت ${data.merged} نسخة مكررة.`
            : `Merged: moved ${data.vacanciesMoved} vacancies and removed ${data.merged} duplicate(s).`,
        );
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setBusyKey(null);
      }
    },
    [ar, queryClient, refetch],
  );

  const mergeAll = async () => {
    for (const group of groups) {
      await runMerge(group);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">{ar ? "دمج المؤسسات المكررة" : "Merge duplicate institutions"}</h1>
          <p className="mt-1.5 max-w-3xl text-sm text-slate-400">
            {ar
              ? "المعاينة بتجمع النسخ المكررة وتحتفظ بالنسخة اللي عليها وظائف أكتر، ثم تنقل الوظائف والتقييمات وتحذف المكرر."
              : "Preview groups duplicates, keeps the copy with the most vacancies, then moves vacancies and testimonials before deleting the duplicate."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/institutions" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 px-4 text-sm font-semibold text-slate-200 transition hover:bg-white/10">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {ar ? "المؤسسات" : "Institutions"}
          </Link>
          {groups.length > 0 && (
            <Button onClick={mergeAll} disabled={busyKey !== null} icon={<GitMerge className="h-4 w-4" aria-hidden="true" />}>
              {busyKey ? (ar ? "جارٍ الدمج…" : "Merging…") : ar ? `دمج الكل (${groups.length})` : `Merge all (${groups.length})`}
            </Button>
          )}
        </div>
      </div>

      {error && <p role="alert" className="rounded-xl bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}
      {done && (
        <p className="flex items-center gap-2 rounded-xl bg-teal-500/10 p-3 text-sm text-teal-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          {done}
        </p>
      )}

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
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">{kept.name}</h2>
                <p className="mt-1 text-xs text-slate-400">
                  {ar
                    ? `سيُحتفظ بهذه النسخة (${kept.vacancies} وظيفة) ويُحذف ${group.duplicateIds.length} مكرر · يُنقل ${group.totals.vacancies} وظيفة، ${group.totals.matches} مطابقة، ${group.totals.testimonials} تقييم`
                    : `Keeping this copy (${kept.vacancies} vacancies), removing ${group.duplicateIds.length} duplicate(s) · moving ${group.totals.vacancies} vacancies, ${group.totals.matches} matches, ${group.totals.testimonials} testimonials`}
                </p>
              </div>
              <Button variant="outline" onClick={() => runMerge(group)} disabled={busyKey !== null}>
                {busyKey === group.key ? (ar ? "جارٍ الدمج…" : "Merging…") : ar ? "تنفيذ الدمج" : "Merge group"}
              </Button>
            </div>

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
                          {isKeep ? (ar ? "سيُحتفظ بها" : "Keep") : ar ? "سيُدمج ويُحذف" : "Merge & delete"}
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
