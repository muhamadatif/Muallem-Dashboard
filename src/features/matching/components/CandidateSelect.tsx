"use client";

import { Sparkles } from "lucide-react";
import SelectField from "@/components/ui/SelectField";
import Badge from "@/components/ui/Badge";
import { useLang } from "@/lib/i18n";
import { formatSubjects } from "@/lib/subjects";
import type { MatchCandidate } from "../types";

type Props = {
  title: string;
  candidates: MatchCandidate[];
  onSelect: (id: string) => void;
  disabled?: boolean;
  error?: boolean;
};

export default function CandidateSelect({ title, candidates, onSelect, disabled = false, error = false }: Props) {
  const { t, lang } = useLang();
  const best = candidates[0];

  return (
    <div className="rounded-xl border border-teal-400/15 bg-teal-400/[0.04] p-3.5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-medium text-teal-100">
          <Sparkles aria-hidden="true" className="h-4 w-4 text-teal-300" />
          {title}
        </div>
        {best && <Badge tone="teal">{lang === "ar" ? `الأعلى ${best.score}%` : `Top ${best.score}%`}</Badge>}
      </div>

      {candidates.length === 0 ? (
        <p className="text-sm text-slate-400">{lang === "ar" ? "لا توجد ترشيحات قوية الآن. ستظهر هنا تلقائيًا عند توفر مرشحين مناسبين." : "No strong matches yet. New candidates will appear here automatically."}</p>
      ) : (
        <SelectField
          label={title}
          hideLabel
          value=""
          onChange={(id) => id && onSelect(id)}
          disabled={disabled}
          placeholder={lang === "ar" ? "اختر مرشحًا للربط..." : "Choose to match..."}
          options={candidates.map((c) => ({ value: c.id, label: `${c.label} · ${formatSubjects(c.sublabel, lang)} · ${c.score}%` }))}
        />
      )}

      {error && (
        <p role="alert" className="mt-2 text-xs text-rose-300">
          {t.errors.generic}
        </p>
      )}
    </div>
  );
}
