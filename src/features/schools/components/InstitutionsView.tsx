"use client";

import Link from "next/link";
import GlassCard from "@/components/ui/GlassCard";
import { useLang } from "@/lib/i18n";
import { useInstitutions } from "../hooks/useInstitutions";
import { formatDate, schoolTypeLabel, placeLabel } from "@/lib/format";
import { formatSubjects } from "@/lib/subjects";

export default function InstitutionsView() {
  const { t, lang } = useLang();
  const ar = lang === "ar";
  const { data: institutions, isPending } = useInstitutions();

  if (isPending) return <p className="text-slate-400">{t.common.loading}</p>;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-white">{ar ? "المؤسسات" : "Institutions"}</h1>
        <Link
          href="/institutions/merge"
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-teal-400/40 px-4 text-sm font-semibold text-teal-200 transition hover:bg-teal-400/10"
        >
          {ar ? "دمج المؤسسات المكررة" : "Merge duplicates"}
        </Link>
      </div>
      <GlassCard className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="bg-white/5">
              <tr className="text-xs uppercase tracking-[0.2em] text-slate-400">
                <th className="px-6 py-4 text-start">{ar ? "المؤسسة" : "Institution"}</th>
                <th className="px-6 py-4 text-start">{ar ? "النوع" : "Type"}</th>
                <th className="px-6 py-4 text-start">{ar ? "المكان" : "Location"}</th>
                <th className="px-6 py-4 text-start">{ar ? "الهاتف" : "Phone"}</th>
                <th className="px-6 py-4 text-start">{ar ? "الطلبات" : "Requests"}</th>
                <th className="px-6 py-4 text-start">{ar ? "التوظيفات" : "Hires"}</th>
                <th className="px-6 py-4 text-start">{ar ? "توظيف مجاني" : "Free hire"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {(institutions ?? []).map((inst) => (
                <tr key={inst.id} className="transition hover:bg-white/5">
                  <td className="px-6 py-4">
                    <Link href={`/institutions/${inst.id}`} className="font-semibold text-white hover:text-teal-200">{inst.name}</Link>
                  </td>
                  <td className="px-6 py-4 text-slate-300">{schoolTypeLabel(inst.type, lang)}</td>
                  <td className="px-6 py-4 text-slate-300">{placeLabel(inst.city, inst.district, lang)}</td>
                  <td className="px-6 py-4 text-slate-300" dir="ltr">{inst.phone}</td>
                  <td className="px-6 py-4 text-slate-300">{inst.requestCount}</td>
                  <td className="px-6 py-4 text-slate-300">{inst.hireCount}</td>
                  <td className="px-6 py-4 text-slate-300">
                    {inst.freeHireUsed ? (ar ? `مستخدم${inst.freeHireDate ? " · " + formatDate(inst.freeHireDate, lang) : ""}` : `Used${inst.freeHireDate ? " · " + formatDate(inst.freeHireDate, lang) : ""}`) : (ar ? "غير مستخدم" : "Not used")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
