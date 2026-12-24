"use client";

import { LayoutGrid, Table } from "lucide-react";
import { useLang } from "@/lib/i18n";

type ViewMode = "table" | "cards";

type Props = {
  mode: ViewMode;
  onChange: (mode: ViewMode) => void;
};

export default function ViewToggle({ mode, onChange }: Props) {
  const { lang } = useLang();
  const ar = lang === "ar";

  return (
    <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-slate-900/60 p-1">
      <button
        type="button"
        onClick={() => onChange("table")}
        className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition ${mode === "table" ? "bg-teal-500/20 text-teal-200" : "text-slate-400 hover:text-slate-200"}`}
      >
        <Table className="h-4 w-4" />
        {ar ? "جدول" : "Table"}
      </button>
      <button
        type="button"
        onClick={() => onChange("cards")}
        className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition ${mode === "cards" ? "bg-teal-500/20 text-teal-200" : "text-slate-400 hover:text-slate-200"}`}
      >
        <LayoutGrid className="h-4 w-4" />
        {ar ? "بطاقات" : "Cards"}
      </button>
    </div>
  );
}
