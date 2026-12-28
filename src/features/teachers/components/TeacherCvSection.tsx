"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AlertCircle, FileText, Upload } from "lucide-react";
import Button from "@/components/ui/Button";
import { useLang } from "@/lib/i18n";
import { formatDate } from "@/lib/format";
import { CV_ACCEPT, cvUploadedAt } from "../lib/cv";

type Props = {
  teacherId?: string;
  cvUrl: string | null;
  compact?: boolean;
  onUploaded?: (cvUrl: string) => void;
  onFileUpload?: (file: File) => Promise<string>;
  error?: string;
};

export default function TeacherCvSection({ teacherId, cvUrl, compact = false, onUploaded, onFileUpload, error: externalError }: Props) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const uploadedAt = cvUploadedAt(cvUrl);
  const formattedDate = uploadedAt ? formatDate(uploadedAt, lang) : null;

  const onFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      let uploadedUrl: string;
      if (onFileUpload) {
        uploadedUrl = await onFileUpload(file);
      } else if (teacherId) {
        const form = new FormData();
        form.append("file", file);
        const res = await fetch(`/api/teachers/${teacherId}/cv`, { method: "POST", body: form });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.message || "Upload failed");
        }
        const data = await res.json();
        uploadedUrl = data.cvUrl;
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ["teacher", teacherId] }),
          queryClient.invalidateQueries({ queryKey: ["teachers"] }),
        ]);
      } else {
        throw new Error("Upload unavailable");
      }
      onUploaded?.(uploadedUrl);
    } catch (err) {
      setError(
        ar
          ? "تعذّر رفع الملف. اسمح بـ PDF أو DOC أو DOCX وبحد أقصى ٥ ميجابايت."
          : (err as Error).message || "Upload failed",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={compact ? "flex flex-col gap-3" : "flex flex-col gap-4"}>
      <input
        ref={inputRef}
        type="file"
        accept={CV_ACCEPT}
        onChange={onFileChange}
        className="hidden"
        aria-label={ar ? "رفع سيرة ذاتية" : "Upload CV"}
      />
      {cvUrl ? (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-400/10 text-teal-200">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <a
                href={`/api/teachers/${teacherId}/cv`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-teal-200 transition hover:text-white hover:underline"
              >
                {ar ? "فتح السيرة الذاتية" : "Open CV"}
              </a>
              {formattedDate && (
                <p className="text-xs text-slate-400">
                  {ar ? `تاريخ الرفع: ${formattedDate}` : `Uploaded: ${formattedDate}`}
                </p>
              )}
            </div>
          </div>
          <Button type="button" variant="outline" icon={<Upload className="h-4 w-4" aria-hidden="true" />} onClick={() => inputRef.current?.click()} disabled={busy}>
            {busy ? (ar ? "جارٍ الرفع…" : "Uploading…") : ar ? "تغيير الملف" : "Replace file"}
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-400">{ar ? "مفيش سيرة مرفوعة" : "No CV uploaded"}</p>
          <Button type="button" variant="outline" icon={<Upload className="h-4 w-4" aria-hidden="true" />} onClick={() => inputRef.current?.click()} disabled={busy}>
            {busy ? (ar ? "جارٍ الرفع…" : "Uploading…") : ar ? "رفع ملف" : "Upload file"}
          </Button>
        </div>
      )}
      {!cvUrl && <p className="text-xs text-slate-500">{ar ? "PDF أو DOC أو DOCX — حتى ٥ ميجابايت" : "PDF, DOC or DOCX — up to 5 MB"}</p>}
      {(externalError || error) && (
        <p role="alert" className="flex items-center gap-2 text-xs text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {externalError || error}
        </p>
      )}
    </div>
  );
}
