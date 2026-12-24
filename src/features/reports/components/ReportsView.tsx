"use client";

import { motion } from "framer-motion";
import { BadgeCheck, BriefcaseBusiness, GraduationCap, Link2, School, Trophy } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import StatCard from "@/components/ui/StatCard";
import Skeleton from "@/components/ui/Skeleton";
import { matchStatusKey } from "@/features/matching/components/MatchStatusBadge";
import { useLang } from "@/lib/i18n";
import { localName, stageLabel } from "@/lib/format";
import { subjectLabel } from "@/lib/subjects";
import { listVariants, itemVariants } from "@/lib/motion";
import type { MatchStatus } from "@/features/matching/types";
import { useReports } from "../hooks/useReports";
import BarList from "./BarList";
import SubmissionsChart from "./SubmissionsChart";

export default function ReportsView() {
  const { data, isPending } = useReports();
  const { t, lang } = useLang();
  const r = t.reports;

  const percent = data && data.kpis.teachers ? Math.round((data.kpis.verifiedTeachers / data.kpis.teachers) * 100) : 0;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title={r.title} description={r.description} />

      {isPending || !data ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : (
        <>
          <motion.div variants={listVariants} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard label={r.teachers} value={data.kpis.teachers} icon={<GraduationCap className="h-5 w-5" />} accent="teal" />
            <StatCard label={r.verifiedTeachers} value={data.kpis.verifiedTeachers} hint={r.percentOfTeachers(percent)} icon={<BadgeCheck className="h-5 w-5" />} accent="emerald" />
            <StatCard label={r.schools} value={data.kpis.schools} icon={<School className="h-5 w-5" />} accent="sky" />
            <StatCard label={r.openVacancies} value={data.kpis.openVacancies} icon={<BriefcaseBusiness className="h-5 w-5" />} accent="amber" />
            <StatCard label={r.matches} value={data.kpis.matches} icon={<Link2 className="h-5 w-5" />} accent="sky" />
            <StatCard label={r.hired} value={data.kpis.hired} icon={<Trophy className="h-5 w-5" />} accent="emerald" />
          </motion.div>

          <div className="grid gap-5 xl:grid-cols-2">
            <motion.div variants={itemVariants} initial="hidden" animate="show" className="xl:col-span-2">
              <SubmissionsChart days={data.submissionsByDay} />
            </motion.div>
            <motion.div variants={itemVariants} initial="hidden" animate="show">
              <BarList
                title={r.byGovernorate}
                description={r.byGovernorateDesc}
                items={data.byGovernorate.map((i) => ({ ...i, label: localName(i.label, lang) }))}
                emptyLabel={t.common.notSpecified}
              />
            </motion.div>
            <motion.div variants={itemVariants} initial="hidden" animate="show">
              <BarList
                title={r.byStage}
                description={r.byStageDesc}
                items={data.byStage.map((i) => ({ ...i, label: stageLabel(i.label, lang) }))}
                gradient="from-amber-300 to-amber-500"
                emptyLabel={t.common.notSpecified}
              />
            </motion.div>
            <motion.div variants={itemVariants} initial="hidden" animate="show">
              <BarList
                title={r.topSubjects}
                description={r.topSubjectsDesc}
                items={data.topSubjects.map((i) => ({ ...i, label: subjectLabel(i.label, lang) }))}
                gradient="from-sky-300 to-sky-500"
                emptyLabel={t.common.notSpecified}
              />
            </motion.div>
            <motion.div variants={itemVariants} initial="hidden" animate="show">
              <BarList
                title={r.matchPipeline}
                description={r.matchPipelineDesc}
                items={data.matchesByStatus.map((i) => ({
                  ...i,
                  label: matchStatusKey[i.label as MatchStatus] ? t.matches[matchStatusKey[i.label as MatchStatus]] : i.label,
                }))}
                gradient="from-emerald-300 to-emerald-500"
                emptyLabel={r.noMatches}
              />
            </motion.div>
          </div>
        </>
      )}
    </div>
  );
}
