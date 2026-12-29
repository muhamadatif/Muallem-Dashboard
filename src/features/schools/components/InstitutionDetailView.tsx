"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import GlassCard from "@/components/ui/GlassCard";
import WhatsAppTemplateMenu from "@/components/ui/WhatsAppTemplateMenu";
import { useLang } from "@/lib/i18n";
import { whatsappHref } from "@/lib/whatsapp";
import { useVacancyMatches } from "@/features/matching/hooks/useVacancyMatches";
import {
  areaValue,
  jobTitleValue,
  stageValue,
  subjectValue,
  type WhatsAppPlaceholderValues,
} from "@/lib/whatsapp-templates";
import { useInstitution } from "../hooks/useInstitutions";
import { schoolTypeLabel, placeLabel } from "@/lib/format";
import Button from "@/components/ui/Button";
import SchoolRequestFormDialog from "./SchoolRequestFormDialog";
import { useState } from "react";
import api from "@/lib/http/client";
import { formatSubjects } from "@/lib/subjects";
import { stageLabel } from "@/lib/format";
import MatchStatusBadge from "@/features/matching/components/MatchStatusBadge";

export default function InstitutionDetailView() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { t, lang } = useLang();
  const ar = lang === "ar";
  const router = useRouter();
  const { data: inst, isPending } = useInstitution(id);
  const primaryRequest = inst ? (inst.requests.find((r) => r.status === "Open") ?? inst.requests[0]) : undefined;
  const { data: vacancyMatches } = useVacancyMatches(primaryRequest?.id ?? null);
  const [creating, setCreating] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const handleDelete = async () => {
    if (!confirm(ar ? "حذف المدرسة؟" : "Delete school?")) return;
    setDeleteError(null);
    try {
      await api.delete(`/api/institutions/${id}`);
      router.push("/institutions");
    } catch (err: unknown) {
      const data = (err as { response?: { data?: { hasRequests?: boolean; requestCount?: number } } })?.response?.data;
      if (data?.hasRequests) {
        setDeleteError(ar ? `لا يمكن حذف المدرسة: لديها ${data.requestCount} طلب. استخدم دمج المؤسسات.` : `Cannot delete: school has ${data.requestCount} requests. Use merge instead.`);
      } else {
        setDeleteError(ar ? "تعذّر حذف المدرسة." : "Could not delete school.");
      }
    }
  };

  if (isPending) return <p className="text-slate-400">{t.common.loading}</p>;
  if (!inst) return <p className="text-slate-400">{ar ? "لم يُعثر على المؤسسة." : "Institution not found."}</p>;

  const wa = whatsappHref(inst.phone);
  const waValues: WhatsAppPlaceholderValues = {
    school_name: inst.name,
    sender_name: t.whatsapp.senderFallback,
    subject: subjectValue(primaryRequest?.subject, lang),
    stage: stageValue(primaryRequest?.educationStage, lang),
    area: areaValue(inst.city, inst.district, lang),
    vacancy_title: primaryRequest ? jobTitleValue(primaryRequest.subject, primaryRequest.educationStage, lang) : "",
    count: vacancyMatches ? vacancyMatches.matching.length : undefined,
  };

  const stageLabels = inst.allStages
    ? [ar ? "جميع المراحل" : "All stages"]
    : inst.stages.map((k) => ({ nursery: ar ? "حضانة" : "Nursery", primary: ar ? "ابتدائي" : "Primary", prep: ar ? "إعدادي" : "Prep", secondary: ar ? "ثانوي" : "Secondary" }[k] ?? k));
  const phones = [inst.phone, inst.phone2, inst.whatsapp].filter(Boolean) as string[];
  void wa;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-white">{inst.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-white/10 px-2 py-0.5 text-xs text-slate-200">{schoolTypeLabel(inst.type, lang)}</span>
            {stageLabels.map((s) => (
              <span key={s} className="rounded-lg bg-teal-500/15 px-2 py-0.5 text-xs text-teal-200">{s}</span>
            ))}
            <span className="text-sm text-slate-400">{placeLabel(inst.city, inst.district, lang)}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => router.push(`/institutions/${id}/edit`)}>{ar ? "تعديل" : "Edit"}</Button>
          <Button variant="ghost" onClick={handleDelete}>{ar ? "حذف" : "Delete"}</Button>
          <WhatsAppTemplateMenu phone={inst.whatsapp || inst.phone} audience="school" values={waValues} />
        </div>
      </div>
      <GlassCard className="p-6">
        <h2 className="mb-3 text-sm font-semibold text-slate-200">{ar ? "بيانات التواصل" : "Contacts"}</h2>
        <div className="flex flex-col gap-2 text-sm">
          {phones.length === 0 && <p className="text-slate-400">{ar ? "غير متوفر" : "Not available"}</p>}
          {phones.map((p) => (
            <div key={p} className="flex flex-wrap items-center gap-2" dir="ltr">
              <a href={`tel:${p.replace(/\s/g, "")}`} className="text-teal-200 hover:underline">{p}</a>
              {whatsappHref(p) && <a href={whatsappHref(p)!} target="_blank" rel="noreferrer" className="text-xs text-slate-400 hover:text-teal-200">{ar ? "واتساب" : "WhatsApp"}</a>}
            </div>
          ))}
          {inst.email && <a href={`mailto:${inst.email}`} className="text-teal-200 hover:underline" dir="ltr">{inst.email}</a>}
          {inst.website && <a href={inst.website} target="_blank" rel="noreferrer" className="text-teal-200 hover:underline break-all" dir="ltr">{inst.website}</a>}
          {inst.contactPerson && <p className="text-slate-300">{ar ? "جهة الاتصال: " : "Contact: "}{inst.contactPerson}</p>}
          {inst.address && <p className="text-slate-300">{inst.address}</p>}
          {inst.notes && <p className="text-slate-400">{inst.notes}</p>}
        </div>
      </GlassCard>
      <GlassCard className="p-6">
        <dl className="grid gap-4 sm:grid-cols-2">
          <div><dt className="text-xs text-slate-400">{ar ? "الطلبات" : "Requests"}</dt><dd className="font-semibold">{inst.requestCount} ({inst.openRequestCount} {ar ? "مفتوحة" : "open"})</dd></div>
          <div><dt className="text-xs text-slate-400">{ar ? "التوظيفات" : "Hires"}</dt><dd className="font-semibold">{inst.hireCount}</dd></div>
          <div><dt className="text-xs text-slate-400">{ar ? "توظيف مجاني" : "Free hire"}</dt><dd className="font-semibold">{inst.freeHireUsed ? (ar ? "مستخدم" : "Used") : (ar ? "غير مستخدم" : "Not used")}</dd></div>
          {inst.verifiedAt && <div><dt className="text-xs text-slate-400">{ar ? "تم التحقق" : "Verified"}</dt><dd className="font-semibold">{new Date(inst.verifiedAt).toLocaleDateString()}</dd></div>}
          {inst.sourceUrl && <div><dt className="text-xs text-slate-400">{ar ? "المصدر" : "Source"}</dt><dd className="font-semibold break-all" dir="ltr"><a href={inst.sourceUrl} target="_blank" rel="noreferrer" className="text-teal-200 hover:underline">{inst.sourceUrl}</a></dd></div>}
        </dl>
      </GlassCard>

      <GlassCard className="p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-white">{ar ? "الطلبات" : "Requests"}</h2>
          <Button variant="outline" onClick={() => setCreating(true)}>{ar ? "إضافة طلب" : "Add request"}</Button>
        </div>
        {inst.requests.length === 0 ? (
          <p className="text-sm text-slate-400">{ar ? "لا توجد طلبات." : "No requests."}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {inst.requests.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3">
                <Link href={`/requests/${r.id}`} className="text-sm text-teal-200 hover:underline">
                  {formatSubjects(r.subject, lang)} · {stageLabel(r.educationStage, lang)}
                </Link>
                <span className="text-xs text-slate-400">{r.status === "Open" ? t.open : t.closed}</span>
              </li>
            ))}
          </ul>
        )}
      </GlassCard>
      {deleteError && (
        <GlassCard className="p-4">
          <p className="text-sm text-rose-300">{deleteError}</p>
          <Link href="/institutions/merge" className="mt-2 inline-block text-sm text-teal-200 hover:underline">{ar ? "فتح دمج المؤسسات" : "Open merge screen"}</Link>
        </GlassCard>
      )}
      <SchoolRequestFormDialog open={creating} onClose={() => setCreating(false)} prefillSchool={inst} />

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
