"use client";

import { RotateCcw } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import SearchInput from "@/components/ui/SearchInput";
import SelectField from "@/components/ui/SelectField";
import Button from "@/components/ui/Button";
import LocationFilter from "@/features/locations/components/LocationFilter";
import { availabilityOptions, stageOptions } from "@/lib/options";
import { subjectOptions } from "@/lib/subjects";
import { useLang } from "@/lib/i18n";
import type { TeacherFilters } from "../types";

type Props = {
  filters: TeacherFilters;
  onChange: (patch: Partial<TeacherFilters>) => void;
  onReset: () => void;
  activeCount: number;
  resultCount?: number;
};

export default function TeacherFilterBar({ filters, onChange, onReset, activeCount, resultCount }: Props) {
  const { t, lang } = useLang();
  const f = t.filters;

  const verifiedOptions = [
    { value: "yes", label: f.verified },
    { value: "no", label: f.pending },
  ];

  return (
    <GlassCard className="flex flex-col gap-4 p-4 sm:p-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <LocationFilter
          governorate={filters.governorate}
          district={filters.district}
          onChange={onChange}
        />
        <SelectField
          label={t.common.stage}
          value={filters.stage}
          placeholder={f.allStages}
          options={stageOptions(lang)}
          onChange={(stage) => onChange({ stage })}
        />
        <SelectField
          label={f.subject}
          value={filters.subject}
          placeholder={f.allSubjects}
          options={subjectOptions(lang)}
          searchable
          searchPlaceholder={lang === "ar" ? "ابحث عن مادة..." : "Search subjects..."}
          noResultsLabel={lang === "ar" ? "لا توجد نتائج" : "No results"}
          onChange={(subject) => onChange({ subject })}
        />
        <SelectField
          label={t.common.available}
          value={filters.availability}
          placeholder={f.allTimes}
          options={availabilityOptions(lang)}
          onChange={(availability) => onChange({ availability })}
        />
        <SelectField
          label={f.verificationStatus}
          value={filters.verified}
          placeholder={f.allStatuses}
          options={verifiedOptions}
          onChange={(verified) => onChange({ verified })}
        />
      </div>

      <SearchInput
        value={filters.q}
        onChange={(q) => onChange({ q })}
        placeholder={f.searchTeachers}
      />

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-400" aria-live="polite">
          {resultCount === undefined ? f.loadingTeachers : t.common.results(resultCount)}
        </p>
        {activeCount > 0 && (
          <Button variant="ghost" onClick={onReset} icon={<RotateCcw aria-hidden="true" className="h-4 w-4" />}>
            {f.clear}
          </Button>
        )}
      </div>
    </GlassCard>
  );
}
