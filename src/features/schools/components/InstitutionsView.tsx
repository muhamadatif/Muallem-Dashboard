"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import GlassCard from "@/components/ui/GlassCard";
import { useLang } from "@/lib/i18n";
import { useInstitutions } from "../hooks/useInstitutions";
import { placeLabel, schoolTypeLabel } from "@/lib/format";
import { governorateOptions, cityOptions, schoolTypeOptions } from "@/lib/options";
import Pagination from "@/components/ui/Pagination";

const PAGE_SIZE = 25;

export default function InstitutionsView() {
  const { t, lang } = useLang();
  const ar = lang === "ar";
  const { data: institutions, isPending } = useInstitutions();

  const [q, setQ] = useState("");
  const [gov, setGov] = useState("");
  const [area, setArea] = useState("");
  const [type, setType] = useState("");
  const [stage, setStage] = useState("");
  const [hasOpen, setHasOpen] = useState(false);
  const [hasPhone, setHasPhone] = useState(false);
  const [page, setPage] = useState(1);

  const govOptions = governorateOptions(lang);
  const areaOptions = gov ? cityOptions(gov, lang) : [];

  const filtered = useMemo(() => {
    const list = institutions ?? [];
    const needle = q.trim().toLowerCase();
    return list.filter((inst) => {
      if (needle && !inst.name.toLowerCase().includes(needle)) return false;
      if (gov && inst.city !== gov) return false;
      if (area && inst.district !== area) return false;
      if (type && schoolTypeLabel(inst.type, lang) !== type) return false;
      if (stage && !(inst.allStages || inst.stages.includes(stage))) return false;
      if (hasOpen && inst.openRequestCount <= 0) return false;
      if (hasPhone && !inst.phone) return false;
      return true;
    });
  }, [institutions, q, gov, area, type, stage, hasOpen, hasPhone, lang]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const stageBadge = (inst: (typeof filtered)[number]) => {
    if (inst.allStages) return [ar ? "جميع المراحل" : "All stages"];
    return inst.stages.map((k) => ({ nursery: ar ? "حضانة" : "Nursery", primary: ar ? "ابتدائي" : "Primary", prep: ar ? "إعدادي" : "Prep", secondary: ar ? "ثانوي" : "Secondary" }[k] ?? k));
  };

  if (isPending) return <p className="text-slate-400">{t.common.loading}</p>;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-white">{ar ? "المدارس" : "Schools"}</h1>
        <div className="flex flex-wrap gap-2">
          <Link href="/institutions/new" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-teal-500/20 px-4 text-sm font-semibold text-teal-200 transition hover:bg-teal-500/30">
            {ar ? "إضافة مدرسة" : "Add school"}
          </Link>
          <Link href="/institutions/import" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-teal-400/40 px-4 text-sm font-semibold text-teal-200 transition hover:bg-teal-400/10">
            {ar ? "استيراد" : "Import"}
          </Link>
          <Link href="/institutions/merge" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-teal-400/40 px-4 text-sm font-semibold text-teal-200 transition hover:bg-teal-400/10">
            {ar ? "دمج المكررات" : "Merge duplicates"}
          </Link>
        </div>
      </div>

      <GlassCard className="p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            className="rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white outline-none focus:border-teal-400/60"
            placeholder={ar ? "بحث بالاسم" : "Search by name"}
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
          />
          <select className="rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white" value={gov} onChange={(e) => { setGov(e.target.value); setArea(""); setPage(1); }}>
            <option value="">{ar ? "كل المحافظات" : "All governorates"}</option>
            {govOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <select className="rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white" value={area} onChange={(e) => { setArea(e.target.value); setPage(1); }} disabled={!gov}>
            <option value="">{ar ? "كل المناطق" : "All areas"}</option>
            {areaOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <select className="rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white" value={type} onChange={(e) => { setType(e.target.value); setPage(1); }}>
            <option value="">{ar ? "كل الأنواع" : "All types"}</option>
            {schoolTypeOptions(lang).map((o) => <option key={o.value} value={o.label}>{o.label}</option>)}
          </select>
          <select className="rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white" value={stage} onChange={(e) => { setStage(e.target.value); setPage(1); }}>
            <option value="">{ar ? "كل المراحل" : "All stages"}</option>
            <option value="nursery">{ar ? "حضانة" : "Nursery"}</option>
            <option value="primary">{ar ? "ابتدائي" : "Primary"}</option>
            <option value="prep">{ar ? "إعدادي" : "Prep"}</option>
            <option value="secondary">{ar ? "ثانوي" : "Secondary"}</option>
          </select>
          <label className="flex items-center gap-2 text-sm text-slate-300">
            <input type="checkbox" checked={hasOpen} onChange={(e) => { setHasOpen(e.target.checked); setPage(1); }} />
            {ar ? "لها طلبات مفتوحة" : "Has open requests"}
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-300">
            <input type="checkbox" checked={hasPhone} onChange={(e) => { setHasPhone(e.target.checked); setPage(1); }} />
            {ar ? "لها هاتف" : "Has phone"}
          </label>
        </div>
      </GlassCard>

      <GlassCard className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="bg-white/5">
              <tr className="text-xs uppercase tracking-[0.2em] text-slate-400">
                <th className="px-6 py-4 text-start">{ar ? "الاسم" : "Name"}</th>
                <th className="px-6 py-4 text-start">{ar ? "النوع" : "Type"}</th>
                <th className="px-6 py-4 text-start">{ar ? "المراحل" : "Stages"}</th>
                <th className="px-6 py-4 text-start">{ar ? "المحافظة · المنطقة" : "Governorate · Area"}</th>
                <th className="px-6 py-4 text-start">{ar ? "الهاتف" : "Phone"}</th>
                <th className="px-6 py-4 text-start">{ar ? "طلبات مفتوحة" : "Open requests"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {paged.map((inst) => (
                <tr key={inst.id} className="transition hover:bg-white/5">
                  <td className="px-6 py-4">
                    <Link href={`/institutions/${inst.id}`} className="font-semibold text-white hover:text-teal-200">{inst.name}</Link>
                  </td>
                  <td className="px-6 py-4 text-slate-300">{schoolTypeLabel(inst.type, lang)}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {stageBadge(inst).map((s) => (
                        <span key={s} className="rounded-md bg-teal-500/15 px-1.5 py-0.5 text-[11px] text-teal-200">{s}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-300">{placeLabel(inst.city, inst.district, lang)}</td>
                  <td className="px-6 py-4 text-slate-300" dir="ltr">{inst.phone ?? (ar ? "غير متوفر" : "Not available")}</td>
                  <td className="px-6 py-4 text-slate-300">{inst.openRequestCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
      <Pagination page={safePage} totalPages={totalPages} onChange={setPage} />
    </div>
  );
}
