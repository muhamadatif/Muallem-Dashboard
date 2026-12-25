"use client";

import SelectField from "@/components/ui/SelectField";
import Badge from "@/components/ui/Badge";
import { useLang } from "@/lib/i18n";
import { formatSubjects } from "@/lib/subjects";
import MatchStatusBadge, { matchStatusKey } from "./MatchStatusBadge";
import { MATCH_STATUSES, type MatchStatus, type MatchSummary } from "../types";

type Props = {
  matches: MatchSummary[];
  onStatusChange: (id: string, status: MatchStatus) => void;
  disabled?: boolean;
};

export default function MatchList({ matches, onStatusChange, disabled = false }: Props) {
  const { t, lang } = useLang();
  if (matches.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{t.matches.title}</p>
      {matches.map((match) => (
        <div
          key={match.id}
          className="flex flex-col gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-100">{match.label}</p>
            <p className="truncate text-xs text-slate-400">{formatSubjects(match.sublabel, lang)}</p>
          </div>
          <div className="flex items-center gap-2 sm:shrink-0">
            {match.score > 0 && <Badge tone="slate">{match.score}%</Badge>}
            <div className="w-40">
              <SelectField
                label={t.matches.status}
                hideLabel
                value={match.status}
                disabled={disabled}
                onChange={(status) => onStatusChange(match.id, status as MatchStatus)}
                placeholder={t.matches.status}
                options={MATCH_STATUSES.map((s) => ({ value: s, label: t.matches[matchStatusKey[s]] }))}
              />
            </div>
            <span className="hidden sm:block">
              <MatchStatusBadge status={match.status} />
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
