"use client";

import { Suspense } from "react";
import { Languages } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { NAV_ITEMS } from "./navigation";
import NavLink from "./NavLink";

export default function MobileNav() {
  const { lang, setLang, t } = useLang();
  return (
    <div className="flex items-center gap-2 border-b border-white/10 bg-slate-950/70 p-3 backdrop-blur-xl lg:hidden">
      <nav
        aria-label={t.mainNav}
        className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto"
      >
        {NAV_ITEMS.map((item) => (
          <div key={item.href} className="flex shrink-0 items-center gap-1.5">
            {item.group === "settings" && (
              <span className="border-s border-white/10 ps-2 text-xs text-slate-500">{t.nav.settings}</span>
            )}
            <Suspense fallback={null}>
              <NavLink item={item} variant="mobile" />
            </Suspense>
          </div>
        ))}
      </nav>
      <button
        type="button"
        onClick={() => setLang(lang === "ar" ? "en" : "ar")}
        aria-label={t.language}
        className="flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-white/10 px-3 text-xs font-medium text-slate-300 transition hover:text-teal-200"
      >
        <Languages aria-hidden="true" className="h-4 w-4" />
        {t.language}
      </button>
    </div>
  );
}
