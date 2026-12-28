"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import GlassCard from "@/components/ui/GlassCard";
import WhatsAppTemplateMenu from "@/components/ui/WhatsAppTemplateMenu";
import { useLang } from "@/lib/i18n";
import { whatsappHref } from "@/lib/whatsapp";
import { useVacancyMatches } from "@/features/matching/hooks/useVacancyMatches";
import {
  SCHOOL_WHATSAPP_TEMPLATES,
  areaValue,
  stageValue,
  subjectValue,
  type WhatsAppPlaceholderValues,
} from "@/lib/whatsapp-templates";
import { useInstitution } from "../hooks/useInstitutions";
import { schoolTypeLabel, placeLabel } from "@/lib/format";
import { formatSubjects } from "@/lib/subjects";
import { stageLabel } from "@/lib/format";
import MatchStatusBadge from "@/features/matching/components/MatchStatusBadge";

export default function InstitutionDetailView() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { t, lang } = useLang();
  const ar = lang === "ar";
  const { data: inst, isPending } = useInstitution(id);
  const primaryRequest = inst ? (inst.requests.find((r) => r.status === "Open") ?? inst.requests[0]) : undefined;
  const { data: vacancyMatches } = useVacancyMatches(primaryRequest?.id ?? null);

  if (isPending) return <p className="text-slate-400">{t.common.loading}</p>;
  if (!inst) return <p className="text-slate-400">{ar ? "لم يُعثر على المؤسسة." : "Institution not found."}</p>;

  const wa = whatsappHref(inst.phone);
  const waValues: WhatsAppPlaceholderValues = {
    school_name: inst.name,
    sender_name: t.whatsapp.senderFallback,
    subject: subjectValue(primaryRequest?.subject, lang),
    stage: stageValue(primaryRequest?.educationStage, lang),
    area: areaValue(inst.city, inst.district, lang),
    count: vacancyMatches ? vacancyMatches.matching.length : undefined,
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-white">{inst.name}</h1>
        <WhatsAppTemplateMenu phone={inst.phone} templates={SCHOOL_WHATSAPP_TEMPLATES} values={waValues} />
      </div>
      <GlassCard className="p-6">
        <dl className="grid gap-4 sm:grid-cols-2">
          <div><dt className="text-xs text-slate-400">{ar ? "النوع" : "Type"}</dt><dd className="font-semibold">{schoolTypeLabel(inst.type, lang)}</dd></div>
          <div><dt className="text-xs text-slate-400">{ar ? "المكان" : "Location"}</dt><dd className="font-semibold">{placeLabel(inst.city, inst.district, lang)}</dd></div>
          <div>
            <dt className="text-xs text-slate-400">{ar ? "الهاتف" : "Phone"}</dt>
            <dd className="flex flex-wrap items-center gap-2 font-semibold" dir="ltr">
              <span>{inst.phone}</span>
              {wa && <a href={wa} target="_blank" rel="noreferrer" className="text-xs text-teal-300 hover:underline">{ar ? "واتساب" : "WhatsApp"}</a>}
            </dd>
          </div>
          <div><dt className="text-xs text-slate-400">{ar ? "البريد" : "Email"}</dt><dd className="font-semibold" dir="ltr">{inst.email ?? "—"}</dd></div>
          <div><dt className="text-xs text-slate-400">{ar ? "الطلبات" : "Requests"}</dt><dd className="font-semibold">{inst.requestCount}</dd></div>
          <div><dt className="text-xs text-slate-400">{ar ? "التوظيفات" : "Hires"}</dt><dd className="font-semibold">{inst.hireCount}</dd></div>
          <div><dt className="text-xs text-slate-400">{ar ? "توظيف مجاني" : "Free hire"}</dt><dd className="font-semibold">{inst.freeHireUsed ? (ar ? "مستخدم" : "Used") : (ar ? "غير مستخدم" : "Not used")}</dd></div>
        </dl>
      </GlassCard>

      <GlassCard className="p-6">
        <h2 className="mb-4 text-lg font-semibold text-white">{ar ? "الطلبات" : "Requests"}</h2>
        {inst.requests.length === 0 ? (
          <p className="text-sm text-slate-400">{ar ? "لا توجد طلبات." : "No requests."}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {inst.requests.map((r) => (
              <li key={r.id}>
                <Link href={`/schools/${r.id}`} className="text-sm text-teal-200 hover:underline">
                  {formatSubjects(r.subject, lang)} · {stageLabel(r.educationStage, lang)} · {r.status}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </GlassCard>

      <GlassCard className="p-6">
        <h2 className="mb-4 text-lg font-semibold text-white">{ar ? "المطابقات" : "Matches"}</h2>
        {inst.matches.length === 0 ? (
          <p className="text-sm text-slate-400">{ar ? "لا توجد مطابقات." : "No matches."}</p>
        ) : (
          <div className="flex flex-col gap-3">
            {inst.matches.map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <div className="min-w-0">
                  <Link href={`/teachers/${m.teacher.id}`} className="font-semibold text-white hover:text-teal-200">{m.teacher.fullName}</Link>
                  <p className="text-xs text-slate-400">{formatSubjects(m.vacancy.subject, lang)}</p>
                </div>
                <MatchStatusBadge status={m.status} />
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
