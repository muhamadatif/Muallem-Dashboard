"use client";

import { useState } from "react";
import GlassCard from "@/components/ui/GlassCard";
import Button from "@/components/ui/Button";
import { useLang } from "@/lib/i18n";
import {
  IMPORT_SKIP_LABELS_AR,
  IMPORT_SKIP_LABELS_EN,
  IMPORT_SKIP_REASONS,
  type ImportCommitResult,
  type ImportDryRun,
} from "../labels";

export default function ImportView() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [file, setFile] = useState<File | null>(null);
  const [dryRun, setDryRun] = useState<ImportDryRun | null>(null);
  const [committed, setCommitted] = useState<ImportCommitResult | null>(null);
  const [busy, setBusy] = useState<"dry-run" | "commit" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const send = async (selected: File, mode: "dry-run" | "commit") => {
    setBusy(mode);
    setError(null);
    try {
      const body = new FormData();
      body.append("file", selected);
      body.append("mode", mode);
      const res = await fetch("/api/import", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Import failed");
      if (mode === "dry-run") {
        setDryRun(data as ImportDryRun);
        setCommitted(null);
      } else {
        setCommitted(data as ImportCommitResult);
      }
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

  const labels = ar ? IMPORT_SKIP_LABELS_AR : IMPORT_SKIP_LABELS_EN;
  const result = committed ?? dryRun;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-white">{ar ? "استيراد الوظائف" : "Import jobs"}</h1>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-400">
          {ar
            ? "ارفع ملف CSV لاستيراد الوظائف دفعة واحدة. بيتم فحص الملف وعرض الأرقام قبل أي إضافة، والمؤسسات الموجودة بالفعل بتُعاد استخدامها من غير تعديل."
            : "Upload a CSV to add vacancies in bulk. The file is analysed first and nothing is written until you confirm; existing institutions are reused without modification."}
        </p>
      </div>

      <GlassCard className="p-6">
        <label className="block text-sm font-semibold text-white">
          {ar ? "ملف CSV" : "CSV file"}
        </label>
        <input
          type="file"
          accept=".csv,text/csv"
          onChange={(e) => onSelect(e.target.files?.[0] ?? null)}
          className="mt-3 block w-full cursor-pointer rounded-xl border border-white/15 bg-slate-900/60 p-3 text-sm text-slate-200 file:me-3 file:rounded-lg file:border-0 file:bg-teal-500/20 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-teal-200"
        />
        <p className="mt-3 text-xs leading-6 text-slate-400">
          {ar
            ? "الأعمدة المتوقعة: n, role, subject_ar, stage_ar, governorate_ar, city_area, salary, posted, source, source_url, school_internal, status, phone, phone_source, type (اختياري: دولية / لغات / خاصة / حضانة)"
            : "Expected columns: n, role, subject_ar, stage_ar, governorate_ar, city_area, salary, posted, source, source_url, school_internal, status, phone, phone_source, type (optional: international / language / private / nursery)"}
        </p>

        {busy && (
          <p className="mt-4 text-sm text-teal-300">
            {busy === "dry-run"
              ? ar ? "جارٍ فحص الملف…" : "Analysing CSV…"
              : ar ? "جارٍ إضافة الوظائف…" : "Importing vacancies…"}
          </p>
        )}
        {error && <p className="mt-4 rounded-xl bg-rose-500/10 p-3 text-sm text-rose-300">{error}</p>}

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button
            onClick={() => file && send(file, "commit")}
            disabled={!file || !dryRun || busy !== null}
          >
            {ar ? "تأكيد الاستيراد" : "Confirm import"}
          </Button>
          {dryRun && !committed && (
            <span className="text-xs text-slate-400">
              {ar
                ? `جاهز للإضافة: ${dryRun.stats.created} وظيفة بعد الفحص`
                : `Ready to add: ${dryRun.stats.created} vacancies`}
            </span>
          )}
        </div>

        {committed && (
          <div className="mt-5 rounded-xl border border-teal-400/30 bg-teal-500/10 p-4 text-sm text-teal-100">
            <p className="font-semibold">
              {ar
                ? `تمت إضافة ${committed.stats.created} وظيفة بنجاح.`
                : `Imported ${committed.stats.created} vacancies successfully.`}
            </p>
            <p className="mt-1">
              {ar
                ? `عدد الوظائف المنشورة الآن على /jobs: ${committed.publicJobsCount}`
                : `Live jobs on /jobs now: ${committed.publicJobsCount}`}
            </p>
          </div>
        )}
      </GlassCard>

      {result && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <GlassCard className="p-5">
              <p className="text-xs text-slate-400">{ar ? "إجمالي الصفوف" : "Total rows"}</p>
              <p className="mt-1 text-2xl font-bold text-white">{result.stats.totalRows}</p>
            </GlassCard>
            <GlassCard className="p-5">
              <p className="text-xs text-slate-400">{committed ? (ar ? "تمت الإضافة" : "Created") : (ar ? "سيتم إضافتها" : "Would create")}</p>
              <p className="mt-1 text-2xl font-bold text-teal-300">{result.stats.created}</p>
            </GlassCard>
            <GlassCard className="p-5">
              <p className="text-xs text-slate-400">{ar ? "صفوف مستبعدة" : "Skipped rows"}</p>
              <p className="mt-1 text-2xl font-bold text-amber-300">{result.stats.skippedTotal}</p>
            </GlassCard>
            <GlassCard className="p-5">
              <p className="text-xs text-slate-400">{ar ? "صفوف من غير تليفون" : "Rows without phone"}</p>
              <p className="mt-1 text-2xl font-bold text-sky-300">{result.stats.withoutPhone}</p>
            </GlassCard>
            <GlassCard className="p-5">
              <p className="text-xs text-slate-400">{ar ? "مواد جديدة" : "New subjects"}</p>
              <p className="mt-1 text-2xl font-bold text-violet-300">{result.stats.newSubjects}</p>
            </GlassCard>
          </div>

          <GlassCard className="p-6">
            <h2 className="text-base font-semibold text-white">{ar ? "تفاصيل الاستبعاد" : "Skip breakdown"}</h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {IMPORT_SKIP_REASONS.filter((reason) => result.stats.byReason[reason] > 0).map((reason) => (
                <div key={reason} className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.04] px-3 py-2 text-sm">
                  <span className="text-slate-300">{labels[reason]}</span>
                  <span className="font-semibold text-amber-300">{result.stats.byReason[reason]}</span>
                </div>
              ))}
              {result.stats.skippedTotal === 0 && (
                <p className="text-sm text-slate-400">{ar ? "لا توجد صفوف مستبعدة." : "No skipped rows."}</p>
              )}
            </div>
            <p className="mt-3 text-xs text-slate-500">
              {ar
                ? "قد ينطبق أكثر من سبب على نفس الصف، لذلك قد يكون مجموع الأسباب أكبر من عدد الصفوف المستبعدة."
                : "More than one reason may apply to a single row, so the reason counts can exceed the skipped row count."}
            </p>
            {result.skipped && result.skipped.length > 0 && (
              <ul className="mt-3 max-h-56 space-y-1 overflow-y-auto text-xs text-amber-200/90">
                {result.skipped.map((s, i) => (
                  <li key={`${s.rowNumber}-${s.reason}-${i}`}>Row {s.rowNumber}: {labels[s.reason]}</li>
                ))}
              </ul>
            )}
            {result.stats.byReason.duplicate_in_file + result.stats.byReason.already_imported > 0 &&
              result.stats.byReason.duplicate_in_file + result.stats.byReason.already_imported >= result.stats.created && (
              <p className="mt-3 rounded-xl bg-amber-500/10 p-3 text-sm text-amber-300">
                {ar
                  ? `تحذير: ${result.stats.byReason.duplicate_in_file + result.stats.byReason.already_imported} صفوف طُويت على نفس المفتاح (مكررة أو مستوردة من قبل). تحقق من حقول المادة والمرحلة والدور.`
                  : `Warning: ${result.stats.byReason.duplicate_in_file + result.stats.byReason.already_imported} rows collapsed onto the same key (duplicate or already imported). Check subject, stage and role fields.`}
              </p>
            )}
          </GlassCard>

          <GlassCard className="p-6">
            <h2 className="text-base font-semibold text-white">
              {ar ? "معاينة أول 20 صفاً للإضافة" : "Preview: first 20 rows to create"}
            </h2>
            {result.preview.length === 0 ? (
              <p className="mt-3 text-sm text-slate-400">{ar ? "لا توجد صفوف للإضافة." : "No rows to create."}</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[900px] text-start text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-xs text-slate-400">
                      <th className="py-2 px-2 text-start">#</th>
                      <th className="py-2 px-2 text-start">{ar ? "المادة" : "Subject"}</th>
                      <th className="py-2 px-2 text-start">{ar ? "المرحلة" : "Stage"}</th>
                      <th className="py-2 px-2 text-start">{ar ? "المحافظة" : "Governorate"}</th>
                      <th className="py-2 px-2 text-start">{ar ? "المنطقة" : "City / area"}</th>
                      <th className="py-2 px-2 text-start">{ar ? "نوع المؤسسة" : "Institution type"}</th>
                      <th className="py-2 px-2 text-start">{ar ? "المؤسسة (داخلي)" : "Institution (internal)"}</th>
                      <th className="py-2 px-2 text-start">{ar ? "الراتب" : "Salary"}</th>
                      <th className="py-2 px-2 text-start">{ar ? "تاريخ النشر" : "Posted"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.preview.map((row) => (
                      <tr key={row.rowNumber} className="border-b border-white/5 text-slate-200">
                        <td className="py-2 px-2 text-slate-400">{row.n}</td>
                        <td className="py-2 px-2">
                          <span className="inline-flex flex-wrap items-center gap-1.5">
                            {row.subject}
                            {row.newSubject && (
                              <span
                                title={row.subjectRaw}
                                className="rounded-full bg-violet-400/15 px-2 py-0.5 text-[11px] font-semibold text-violet-200"
                              >
                                {ar ? "مادة جديدة" : "New subject"}
                              </span>
                            )}
                          </span>
                        </td>
                        <td className="py-2 px-2">{row.stage}</td>
                        <td className="py-2 px-2">{row.governorate}</td>
                        <td className="py-2 px-2">{row.city}</td>
                        <td className="py-2 px-2">{row.type}</td>
                        <td className="py-2 px-2">{row.institution}</td>
                        <td className="py-2 px-2">{row.salary}</td>
                        <td className="py-2 px-2">{row.posted}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="mt-4 text-xs text-slate-400">
              {ar
                ? "أسماء المؤسسات وأرقام الهواتف وروابط المصدر للاستخدام الداخلي فقط، ولا تظهر أبداً في وصف الوظيفة أو في صفحة /jobs العامة."
                : "Institution names, phone numbers and source URLs are internal only and never appear in job descriptions or on the public /jobs page."}
            </p>
          </GlassCard>
        </>
      )}
    </div>
  );
}
