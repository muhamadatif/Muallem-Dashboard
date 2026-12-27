"use client";

import { useLang } from "@/lib/i18n";
import { formatSubjects } from "@/lib/subjects";
import { stageLabel } from "@/lib/format";
import { useVacancyMatches, useRecommendMatch } from "../hooks/useVacancyMatches";
import type { VacancyMatchTeacher } from "../types";
import Button from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";
import GlassCard from "@/components/ui/GlassCard";

type Props = { open: boolean; onClose: () => void; vacancyId: string | null; vacancySubject: string };

function TeacherRow({ teacher, onRecommend, recommending }: { teacher: VacancyMatchTeacher; onRecommend: () => void; recommending: boolean }) {
  const { t, lang } = useLang();
  const ar = lang === "ar";
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-semibold text-white">{teacher.fullName}</p>
          {teacher.applied && teacher.matching && (
            <span className="rounded-full bg-teal-400/15 px-2.5 py-0.5 text-xs font-medium text-teal-200">
              {ar ? "مطابق" : "Matching"}
            </span>
          )}
        </div>
        <p className="mt-1 text-xs text-slate-400" dir="ltr">{teacher.phone}</p>
        <p className="mt-1 text-sm text-slate-300">
          {formatSubjects(teacher.subjects, lang)} · {stageLabel(teacher.educationStage, lang)} · {teacher.yearsExperience} {ar ? "سنة" : "yrs"}
        </p>
        {teacher.cvUrl && (
          <a href={`/api/teachers/${teacher.id}/cv`} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs text-teal-200 hover:underline">
            {ar ? "عرض السيرة الذاتية" : "View CV"}
          </a>
        )}
      </div>
      <Button
        onClick={onRecommend}
        disabled={recommending || teacher.matchStatus === "Proposed"}
        className="h-9 shrink-0 px-3 text-xs"
      >
        {teacher.matchStatus === "Proposed" ? (ar ? "مُرشّح" : "Recommended") : (ar ? "رشّح للمدرسة" : "Recommend to school")}
      </Button>
    </div>
  );
}

export default function VacancyMatchesPanel({ open, onClose, vacancyId, vacancySubject }: Props) {
  const { t, lang } = useLang();
  const ar = lang === "ar";
  const { data, isPending } = useVacancyMatches(vacancyId);
  const recommend = useRecommendMatch();

  const recommendTeacher = (teacherId: string) => {
    if (!vacancyId) return;
    recommend.mutate({ teacherId, vacancyId });
  };

  return (
    <Dialog open={open} onClose={onClose} title={ar ? "المطابقات" : "Matches"} description={ar ? "قدّموا على الوظيفة ومطابقين بالمعايير" : "Applied and criteria-matching teachers"} closeLabel={ar ? "إغلاق" : "Close"}>
      <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {isPending && <p className="text-slate-400">{t.common.loading}</p>}

        <section>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-teal-200">
            {ar ? "قدّموا على الوظيفة" : "Applied to this job"} ({data?.applied.length ?? 0})
          </h3>
          <div className="flex flex-col gap-3">
            {data?.applied.length === 0 && <p className="text-sm text-slate-400">{ar ? "لا يوجد متقدمون." : "No applicants yet."}</p>}
            {data?.applied.map((teacher) => (
              <TeacherRow
                key={teacher.id}
                teacher={teacher}
                onRecommend={() => recommendTeacher(teacher.id)}
                recommending={recommend.isPending && recommend.variables?.teacherId === teacher.id}
              />
            ))}
          </div>
        </section>

        <section>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-400">
            {ar ? "مطابقين بالمعايير" : "Matching by criteria"} ({data?.matching.length ?? 0})
          </h3>
          <div className="flex flex-col gap-3">
            {data?.matching.length === 0 && <p className="text-sm text-slate-400">{ar ? "لا يوجد مطابقون." : "No matching teachers."}</p>}
            {data?.matching.map((teacher) => (
              <TeacherRow
                key={teacher.id}
                teacher={teacher}
                onRecommend={() => recommendTeacher(teacher.id)}
                recommending={recommend.isPending && recommend.variables?.teacherId === teacher.id}
              />
            ))}
          </div>
        </section>
      </div>
    </Dialog>
  );
}
