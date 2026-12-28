"use client";

import { motion } from "framer-motion";
import { BadgeCheck, BriefcaseBusiness, GraduationCap, Link2, School, Clock } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import StatCard from "@/components/ui/StatCard";
import Skeleton from "@/components/ui/Skeleton";
import { useLang } from "@/lib/i18n";
import { itemVariants, listVariants } from "@/lib/motion";
import { useOverview } from "../hooks/useOverview";
import RecentTeachers from "./RecentTeachers";
import RecentVacancies from "./RecentVacancies";

export default function OverviewView() {
  const { data, isPending } = useOverview();
  const { t } = useLang();
  const o = t.overview;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title={o.title} description={o.description} />

      {isPending || !data ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : (
        <>
          <motion.div variants={listVariants} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard label={o.teachers} value={data.stats.teachers} hint={o.teachersHint} icon={<GraduationCap className="h-5 w-5" />} accent="teal" />
            <StatCard label={o.awaiting} value={data.stats.unverifiedTeachers} hint={o.awaitingHint} icon={<Clock className="h-5 w-5" />} accent="amber" />
            <StatCard label={o.schools} value={data.stats.schools} hint={o.schoolsHint} icon={<School className="h-5 w-5" />} accent="sky" />
            <StatCard label={o.openVacancies} value={data.stats.openVacancies} hint={o.openHint} icon={<BriefcaseBusiness className="h-5 w-5" />} accent="teal" />
            <StatCard label={o.matches} value={data.stats.matches} hint={o.matchesHint} icon={<Link2 className="h-5 w-5" />} accent="sky" />
            <StatCard label={o.hired} value={data.stats.hired} hint={o.hiredHint} icon={<BadgeCheck className="h-5 w-5" />} accent="emerald" />
          </motion.div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <motion.div variants={itemVariants} initial="hidden" animate="show" className="min-w-0">
              <RecentTeachers teachers={data.recentTeachers} />
            </motion.div>
            <motion.div variants={itemVariants} initial="hidden" animate="show" className="min-w-0">
              <RecentVacancies vacancies={data.recentVacancies} />
            </motion.div>
          </div>
        </>
      )}
    </div>
  );
}
