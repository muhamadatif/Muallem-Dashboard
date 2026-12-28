"use client";

import { BadgeCheck, Clock, FileText, GraduationCap, Mail, MapPin, Phone, Wallet } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import CandidateSelect from "@/features/matching/components/CandidateSelect";
import MatchList from "@/features/matching/components/MatchList";
import type { MatchStatus } from "@/features/matching/types";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React from "react";
import { useLang } from "@/lib/i18n";
import ActionMenu from "@/components/ui/ActionMenu";
import { useDeleteTeacher } from "../hooks/useUpdateTeacher";
import { availabilityLabel, formatDate, formatSalary, initials, placeLabel, stageLabel } from "@/lib/format";
import { formatSubjects } from "@/lib/subjects";
import { whatsappHref } from "@/lib/whatsapp";
import type { TeacherRecord } from "../types";

type Props = {
  teacher: TeacherRecord;
  onToggleVerified: (verified: boolean) => void;
  verifying: boolean;
  onMatch: (vacancyId: string) => void;
  matching: boolean;
  matchFailed: boolean;
  onStatusChange: (matchId: string, status: MatchStatus) => void;
};

const Detail = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) => (
  <div className="flex min-w-0 items-start gap-2.5">
    <span className="mt-0.5 text-slate-400">{icon}</span>
    <div className="min-w-0">
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="truncate text-sm text-slate-200">{value}</dd>
    </div>
  </div>
);

export default function TeacherCard({
  teacher,
  onToggleVerified,
  verifying,
  onMatch,
  matching,
  matchFailed,
  onStatusChange,
}: Props) {
  const { t, lang } = useLang();
  const ar = lang === "ar";
  const router = useRouter();
  const del = useDeleteTeacher();

  const openCard = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest("button, a, input, select, [role='combobox'], [role='listbox']")) return;
    router.push(`/teachers/${teacher.id}`);
  };

  return (
    <div onClick={openCard} className="cursor-pointer">
    <GlassCard className="flex flex-col gap-5 p-5 transition duration-300 hover:border-white/20 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-400/80 to-teal-700 text-sm font-bold text-white shadow-lg shadow-teal-500/20">
            {initials(teacher.fullName)}
          </div>
          <div className="min-w-0 flex-1">
            <Link href={`/teachers/${teacher.id}`} className="relative z-10 block w-full truncate text-base font-semibold text-white hover:text-teal-200">{teacher.fullName}</Link>
            <p className="truncate text-sm text-slate-400">{formatSubjects(teacher.subjects, lang)}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {teacher.verified ? (
            <Badge tone="emerald">
              <BadgeCheck aria-hidden="true" className="h-3.5 w-3.5" /> {t.teachers.verifiedBadge}
            </Badge>
          ) : (
            <Badge tone="amber">
              <Clock aria-hidden="true" className="h-3.5 w-3.5" /> {t.teachers.pendingBadge}
            </Badge>
          )}
          <ActionMenu
            label={t.common.actions}
            items={[
              ...(whatsappHref(teacher.phone) ? [{ label: ar ? "فتح واتساب" : "Open WhatsApp", href: whatsappHref(teacher.phone)!, external: true }] : []),
              { label: teacher.verified ? t.teachers.unverify : t.teachers.verify, onClick: () => onToggleVerified(!teacher.verified) },
              { label: ar ? "تعديل" : "Edit", onClick: () => router.push(`/teachers/${teacher.id}/edit`) },
              { label: ar ? "حذف" : "Delete", onClick: () => { if (confirm(ar ? "حذف المدرس؟" : "Delete teacher?")) del.mutate(teacher.id); }, tone: "danger" },
            ]}
          />
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
        <Detail icon={<GraduationCap className="h-4 w-4" />} label={t.teachers.educationStage} value={stageLabel(teacher.educationStage, lang)} />
        <Detail icon={<MapPin className="h-4 w-4" />} label={t.common.location} value={placeLabel(teacher.city, teacher.district, lang)} />
        <Detail icon={<Wallet className="h-4 w-4" />} label={t.teachers.expectedSalary} value={formatSalary(teacher.salaryMin, teacher.salaryMax, lang)} />
        <Detail icon={<Clock className="h-4 w-4" />} label={t.common.available} value={`${availabilityLabel(teacher.availability, lang)} · ${t.common.yrsExp(teacher.yearsExperience)}`} />
      </dl>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <a
          href={`tel:${teacher.phone}`}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg text-teal-200 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400/60"
        >
          <Phone aria-hidden="true" className="h-4 w-4" /> {teacher.phone}
        </a>
        {teacher.email && (
          <a
            href={`mailto:${teacher.email}`}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg text-teal-200 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400/60"
          >
            <Mail aria-hidden="true" className="h-4 w-4" /> {teacher.email}
          </a>
        )}
        {teacher.cvUrl && (
          <a
            href={`/api/teachers/${teacher.id}/cv`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg text-teal-200 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400/60"
          >
            <FileText aria-hidden="true" className="h-4 w-4" /> {ar ? "السيرة" : "CV"}
          </a>
        )}
        <span className="text-xs text-slate-500">
          {t.common.submitted} {formatDate(teacher.createdAt, lang)}
        </span>
      </div>

      <div className="flex justify-end">
        <Button variant="outline" onClick={() => onToggleVerified(!teacher.verified)} disabled={verifying}>
          {verifying ? t.common.saving : teacher.verified ? t.teachers.removeVerification : t.teachers.markVerified}
        </Button>
      </div>

      <div className="flex flex-col gap-4 border-t border-white/10 pt-5">
        <MatchList matches={teacher.matches} onStatusChange={onStatusChange} />
        <CandidateSelect
          title={t.teachers.matchTitle}
          candidates={teacher.suggestions}
          onSelect={onMatch}
          disabled={matching}
          error={matchFailed}
        />
      </div>
    </GlassCard>
    </div>
  );
}
