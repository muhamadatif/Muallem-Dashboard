"use client";

import { Building2, GraduationCap, Mail, MapPin, Phone, Wallet, BookOpen, UserRound } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import CandidateSelect from "@/features/matching/components/CandidateSelect";
import MatchList from "@/features/matching/components/MatchList";
import type { MatchStatus } from "@/features/matching/types";
import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLang } from "@/lib/i18n";
import ActionMenu from "@/components/ui/ActionMenu";
import { useDeleteSchoolRequest } from "../hooks/useUpdateSchoolRequest";
import { formatDate, formatSalary, placeLabel, schoolTypeLabel, stageLabel } from "@/lib/format";
import { formatSubjects } from "@/lib/subjects";
import { whatsappHref } from "@/lib/whatsapp";
import type { VacancyRecord } from "../types";

type Props = {
  vacancy: VacancyRecord;
  onToggleStatus: (status: "Open" | "Closed") => void;
  togglingStatus: boolean;
  onMatch: (teacherId: string) => void;
  matching: boolean;
  matchFailed: boolean;
  onStatusChange: (matchId: string, status: MatchStatus) => void;
  onOpenMatches: () => void;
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

export default function VacancyCard({
  vacancy,
  onToggleStatus,
  togglingStatus,
  onMatch,
  matching,
  matchFailed,
  onStatusChange,
  onOpenMatches,
}: Props) {
  const { t, lang } = useLang();
  const ar = lang === "ar";
  const router = useRouter();
  const del = useDeleteSchoolRequest();
  const isOpen = vacancy.status === "Open";
  const { school } = vacancy;
  const isParent = school.applicantType === "individual";

  const openCard = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest("button, a, input, select, [role='combobox'], [role='listbox']")) return;
    router.push(`/requests/${vacancy.id}`);
  };

  return (
    <div onClick={openCard} className="cursor-pointer">
    <GlassCard className="flex flex-col gap-5 p-5 transition duration-300 hover:border-white/20 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300/80 to-amber-600 text-white shadow-lg shadow-amber-500/20">
            <Building2 aria-hidden="true" className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <Link href={`/institutions/${school.id}`} className="relative z-10 block w-full truncate text-base font-semibold text-white hover:text-teal-200">{school.name}</Link>
            <p className="truncate text-sm text-slate-400">
              {isParent ? t.common.parentTutoring : schoolTypeLabel(school.type, lang)} · {placeLabel(school.city, school.district, lang)}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <ActionMenu
            label={t.common.actions}
            items={[
              ...(whatsappHref(school.phone) ? [{ label: ar ? "فتح واتساب" : "Open WhatsApp", href: whatsappHref(school.phone)!, external: true }] : []),
              { label: ar ? "تعديل" : "Edit", onClick: () => router.push(`/requests/${vacancy.id}/edit`) },
              { label: isOpen ? (ar ? "إغلاق" : "Close") : (ar ? "إعادة فتح" : "Reopen"), onClick: () => onToggleStatus(isOpen ? "Closed" : "Open") },
              { label: ar ? "حذف" : "Delete", onClick: () => { if (confirm(ar ? "حذف الطلب؟" : "Delete request?")) del.mutate(vacancy.id, { onSuccess: () => router.push("/requests") }); }, tone: "danger" },
            ]}
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <Badge tone={isOpen ? "teal" : "slate"}>{isOpen ? t.open : t.closed}</Badge>
      </div>
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
        <p className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-400">{t.requests.lookingFor}</p>
        <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
          <Detail
            icon={<BookOpen className="h-4 w-4" />}
            label={t.common.subject}
            value={vacancy.level ? `${formatSubjects(vacancy.subject, lang)} · ${vacancy.level}` : formatSubjects(vacancy.subject, lang)}
          />
          <Detail icon={<GraduationCap className="h-4 w-4" />} label={t.common.stage} value={stageLabel(vacancy.educationStage, lang)} />
          <Detail icon={<MapPin className="h-4 w-4" />} label={t.requests.jobLocation} value={vacancy.location} />
          <Detail icon={<Wallet className="h-4 w-4" />} label={t.common.salary} value={formatSalary(vacancy.salaryMin, vacancy.salaryMax, lang)} />
        </dl>
        {vacancy.requirements && (
          <p className="mt-4 border-t border-white/10 pt-3 text-sm text-slate-300">{vacancy.requirements}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <span className="inline-flex items-center gap-2 text-slate-300">
          <UserRound aria-hidden="true" className="h-4 w-4 text-slate-400" />{" "}
          {school.contactPerson ?? t.common.noContact}
        </span>
        <a
          href={`tel:${school.phone}`}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg text-teal-200 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400/60"
        >
          <Phone aria-hidden="true" className="h-4 w-4" /> {school.phone}
        </a>
        {school.email && (
          <a
            href={`mailto:${school.email}`}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg text-teal-200 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400/60"
          >
            <Mail aria-hidden="true" className="h-4 w-4" /> {school.email}
          </a>
        )}
        <span className="text-xs text-slate-500">
          {t.common.posted} {formatDate(vacancy.createdAt, lang)}
        </span>
      </div>


      <div className="flex flex-col gap-4 border-t border-white/10 pt-5">
        <MatchList matches={vacancy.matches} onStatusChange={onStatusChange} />
        <CandidateSelect
          title={t.requests.matchTitle}
          candidates={vacancy.suggestions}
          onSelect={onMatch}
          disabled={matching || !isOpen}
          error={matchFailed}
        />
      </div>
    </GlassCard>
    </div>
  );
}
