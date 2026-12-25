"use client";

import { useState } from "react";
import Link from "next/link";
import GlassCard from "@/components/ui/GlassCard";
import SelectField from "@/components/ui/SelectField";
import Button from "@/components/ui/Button";
import { useLang } from "@/lib/i18n";
import { useMatches } from "../hooks/useMatches";
import { useDeleteMatch, useUpdateMatchStatus } from "../hooks/useMatchMutations";
import { MATCH_STATUSES } from "../types";
import { matchStatusKey } from "./MatchStatusBadge";
import { formatSubjects } from "@/lib/subjects";
import { stageLabel } from "@/lib/format";

export default function MatchesView() {
  const { t, lang } = useLang();
  const ar = lang === "ar";
  const [status, setStatus] = useState<string>("");
  const { data: matches, isPending } = useMatches(status);
  const update = useUpdateMatchStatus();
  const del = useDeleteMatch();

  const statusOptions = MATCH_STATUSES.map((s) => ({ value: s, label: t.matches[matchStatusKey[s]] }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-white">{ar ? "المطابقات" : "Matches"}</h1>
        <SelectField
          label={t.common.status}
          value={status}
          placeholder={ar ? "كل الحالات" : "All statuses"}
          options={statusOptions}
          onChange={setStatus}
        />
      </div>

      {isPending ? (
        <p className="text-slate-400">{t.common.loading}</p>
      ) : (matches ?? []).length === 0 ? (
        <GlassCard className="p-6 text-center text-slate-400">{ar ? "لا توجد مطابقات." : "No matches yet."}</GlassCard>
      ) : (
        <GlassCard className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-sm">
              <thead className="bg-white/5">
                <tr className="text-xs uppercase tracking-[0.2em] text-slate-400">
                  <th className="px-6 py-4 text-start">{ar ? "المدرسة" : "School"}</th>
                  <th className="px-6 py-4 text-start">{ar ? "المدرس" : "Teacher"}</th>
                  <th className="px-6 py-4 text-start">{ar ? "الهاتف" : "Phone"}</th>
                  <th className="px-6 py-4 text-start">{ar ? "السيرة" : "CV"}</th>
                  <th className="px-6 py-4 text-start">{ar ? "الطلب" : "Request"}</th>
                  <th className="px-6 py-4 text-start">{t.common.status}</th>
                  <th className="px-6 py-4 text-start">{ar ? "الرسوم" : "Fee"}</th>
                  <th className="px-6 py-4 text-start">{ar ? "التاريخ" : "Date"}</th>
                  <th className="px-6 py-4 text-start">{ar ? "إجراءات" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {(matches ?? []).map((m) => (
                  <tr key={m.id}>
                    <td className="px-6 py-4">
                      <Link href={`/institutions/${m.school.id}`} className="font-semibold text-white hover:text-teal-200">{m.school.name}</Link>
                      <p className="text-xs text-slate-400">{m.school.city}</p>
                    </td>
                    <td className="px-6 py-4">
                      <Link href={`/teachers/${m.teacher.id}`} className="font-semibold text-white hover:text-teal-200">{m.teacher.fullName}</Link>
                    </td>
                    <td className="px-6 py-4 text-slate-300" dir="ltr">{m.teacher.phone}</td>
                    <td className="px-6 py-4">
                      {m.teacher.cvUrl ? (
                        <a href={`/api/teachers/${m.teacher.id}/cv`} target="_blank" rel="noreferrer" className="text-xs font-medium text-teal-200 hover:underline">
                          {ar ? "عرض" : "View"}
                        </a>
                      ) : (
                        <span className="text-xs text-slate-500">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-slate-200">{formatSubjects(m.vacancy.subject, lang)}</p>
                      <p className="text-xs text-slate-400">{stageLabel(m.vacancy.educationStage, lang)}</p>
                    </td>
                    <td className="px-6 py-4">
                      <SelectField
                        label={t.common.status}
                        hideLabel
                        value={m.status}
                        disabled={false}
                        onChange={(status) => update.mutate({ id: m.id, status: status as any })}
                        placeholder={t.common.status}
                        options={MATCH_STATUSES.map((s) => ({ value: s, label: t.matches[matchStatusKey[s]] }))}
                      />
                    </td>
                    <td className="px-6 py-4">
                      <input
                        type="number"
                        min={0}
                        defaultValue={m.fee ?? ""}
                        onBlur={(e) => {
                          const val = e.target.value === "" ? undefined : Number(e.target.value);
                          update.mutate({ id: m.id, fee: val });
                        }}
                        className="h-9 w-24 rounded-xl border border-white/10 bg-slate-900/70 px-3 text-sm text-slate-100 outline-none focus-visible:border-teal-400 focus-visible:ring-2 focus-visible:ring-teal-400/40"
                      />
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-400">
                      {new Date(m.createdAt).toLocaleDateString(lang === "ar" ? "ar-EG" : "en-GB")}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {m.reviewToken && (
                          <a
                            href={`https://www.getmuallem.com/reviews/new?t=${m.reviewToken}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-medium text-teal-200 hover:underline"
                          >
                            {ar ? "اطلب رأي" : "Request review"}
                          </a>
                        )}
                        <Button
                          variant="ghost"
                          onClick={() => {
                            if (confirm(ar ? "حذف المطابقة؟" : "Delete match?")) del.mutate(m.id);
                          }}
                          className="h-9 px-3 text-xs text-rose-300"
                        >
                          {ar ? "حذف" : "Delete"}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}
    </div>
  );
}
