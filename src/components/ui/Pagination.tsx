"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Button from "./Button";
import { useLang } from "@/lib/i18n";

type Props = {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
};

export default function Pagination({ page, totalPages, onChange }: Props) {
  const { lang } = useLang();
  const ar = lang === "ar";
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/60 px-4 py-2">
      <Button
        variant="ghost"
        className="h-9 px-3 text-xs"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        icon={ar ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
      >
        {ar ? "السابق" : "Previous"}
      </Button>
      <p className="text-sm text-slate-400">
        {ar ? `صفحة ${page} من ${totalPages}` : `Page ${page} of ${totalPages}`}
      </p>
      <Button
        variant="ghost"
        className="h-9 px-3 text-xs"
        disabled={page === totalPages}
        onClick={() => onChange(page + 1)}
        icon={ar ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
      >
        {ar ? "التالي" : "Next"}
      </Button>
    </div>
  );
}
