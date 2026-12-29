"use client";

import { useState } from "react";
import Link from "next/link";
import GlassCard from "@/components/ui/GlassCard";
import Button from "@/components/ui/Button";
import { useLang } from "@/lib/i18n";

export default function InstitutionImportView() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [file, setFile] = useState<File | null>(null);
  const [dryRun, setDryRun] = useState<any>(null);
  const [committed, setCommitted] = useState<{ created: number; missingPhoneCount?: number; missingStageCount?: number } | null>(null);
  const [busy, setBusy] = useState<"dry-run" | "commit" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const send = async (selected: File, mode: "dry-run" | "commit") => {
    setBusy(mode);
    setError(null);
    try {
      const body = new FormData();
      body.append("file", selected);
      body.append("mode", mode);
      const res = await fetch("/api/institutions/import", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Import failed");
      if (mode === "dry-run") { setDryRun(data); setCommitted(null); }
      else { setCommitted(data); }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed");
      if (mode === "dry-run") setDryRun(null);
    } finally {
      setBusy(null);
    }
  };

  const onSelect = (selected: File | null) => {
    setFile(selected);
    setDryRun(null);
    setCommitted(null);
    setError(null);
    if (selected) void send(selected, "dry-run");
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-white">{ar ? "استيراد المدارس" : "Import schools"}</h1>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-400">
          {ar ? "ارفع ملف CSV لاستيراد المدارس. يتم فحص الملف قبل الإضافة." : "Upload a CSV to import schools. The file is analysed first."}
        </p>
      </div>
      <GlassCard className="p-6">
        <label className="block text-sm font-semibold text-white">{ar ? "ملف CSV" : "CSV file"}</label>
        <input type="file" accept=".csv,text/csv" onChange={(e) => onSelect(e.target.files?.[0] ?? null)} className="mt-3 block w-full cursor-pointer rounded-xl border border-white/15 bg-slate-900/60 p-3 text-sm text-slate-200 file:me-3 file:rounded-lg file:border-0 file:bg-teal-500/20 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-teal-200" />
        <p className="mt-3 text-xs leading-6 text-slate-400">
          {ar ? "الأعمدة: name,type,stages,governorate,area,address,phone,phone2,whatsapp,email,website,source_url,notes. المراحل مفصولة بـ ; وتقبل: حضانة/ابتدائي/إعدادي/ثانوي أو nursery/primary/prep/secondary، و«جميع المراحل»/«كل المراحل»/all لجميع المراحل" : "Columns: name,type,stages,governorate,area,address,phone,phone2,whatsapp,email,website,source_url,notes. Stages separated by ; accepts Arabic or English labels, and 'all'/'جميع المراحل'/'كل المراحل' for all stages"}
        </p>
        {busy && <p className="mt-4 text-sm text-teal-300">{busy === "dry-run" ? (ar ? "جارٍ فحص الملف…" : "Analysing CSV…") : (ar ? "جارٍ الإضافة…" : "Importing…")}</p>}
        {error && <p className="mt-4 rounded-xl bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}
        {dryRun && !committed && (
          <div className="mt-4 text-sm text-slate-200">
            <p>{ar ? `صفوف: ${dryRun.stats.totalRows}` : `Rows: ${dryRun.stats.totalRows}`}</p>
            <p>{ar ? `جديدة: ${dryRun.stats.newCount}` : `New: ${dryRun.stats.newCount}`}</p>
            <p>{ar ? `مكررة: ${dryRun.stats.duplicateCount}` : `Duplicates: ${dryRun.stats.duplicateCount}`}</p>
            <p>{ar ? `غير صالحة: ${dryRun.stats.invalidCount}` : `Invalid: ${dryRun.stats.invalidCount}`}</p>
            <p>{ar ? `بدون هاتف: ${dryRun.stats.missingPhoneCount}` : `Missing phone: ${dryRun.stats.missingPhoneCount}`}</p>
            <p>{ar ? `بدون مرحلة: ${dryRun.stats.missingStageCount}` : `Missing stage: ${dryRun.stats.missingStageCount}`}</p>
            {dryRun.preview.filter((r: any) => r.status === "invalid" && r.error).length > 0 && (
              <ul className="mt-2 text-xs text-rose-300">
                {dryRun.preview.filter((r: any) => r.status === "invalid" && r.error).map((r: any) => (
                  <li key={r.rowNumber}>Row {r.rowNumber}: {r.error}</li>
                ))}
              </ul>
            )}
            {dryRun.preview.filter((r: any) => r.warning).length > 0 && (
              <ul className="mt-2 text-xs text-amber-300">
                {dryRun.preview.filter((r: any) => r.warning).map((r: any) => (
                  <li key={r.rowNumber}>Row {r.rowNumber}: {r.warning}</li>
                ))}
              </ul>
            )}
          </div>
        )}
        {committed && (
          <div className="mt-5 rounded-xl border border-teal-400/30 bg-teal-500/10 p-4 text-sm text-teal-100">
            <p className="font-semibold">{ar ? `تمت إضافة ${committed.created} مدرسة.` : `Imported ${committed.created} schools.`}</p>
            <p className="mt-1">{ar ? `بدون هاتف: ${committed.missingPhoneCount ?? 0}` : `Missing phone: ${committed.missingPhoneCount ?? 0}`}</p>
            <p className="mt-1">{ar ? `بدون مرحلة: ${committed.missingStageCount ?? 0}` : `Missing stage: ${committed.missingStageCount ?? 0}`}</p>
            <Link href="/institutions/merge" className="mt-2 inline-block text-sm text-teal-200 hover:underline">{ar ? "فتح دمج المكررات" : "Open merge screen"}</Link>
          </div>
        )}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button onClick={() => file && send(file, "commit")} disabled={!file || !dryRun || busy !== null}>
            {ar ? "تأكيد الاستيراد" : "Confirm import"}
          </Button>
        </div>
      </GlassCard>
    </div>
  );
}
