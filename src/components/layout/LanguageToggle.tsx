"use client";

import { Languages } from "lucide-react";
import { useLang } from "@/lib/i18n";

export default function LanguageToggle() {
  const { lang, setLang, t } = useLang();
  return (
    <button
      type="button"
      onClick={() => setLang(lang === "ar" ? "en" : "ar")}
      aria-label={t.language}
      className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-teal-200"
    >
      <Languages aria-hidden="true" className="h-4.5 w-4.5" />
      {t.language}
    </button>
  );
}
