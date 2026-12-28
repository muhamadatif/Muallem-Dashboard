"use client";

import { Suspense } from "react";
import { useLang } from "@/lib/i18n";
import { NAV_ITEMS } from "./navigation";
import NavLink from "./NavLink";
import LogoutButton from "./LogoutButton";
import LanguageToggle from "./LanguageToggle";

export default function Sidebar() {
  const { t } = useLang();
  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-e border-white/10 bg-slate-950/60 p-5 backdrop-blur-xl lg:flex">
      <div className="mb-8 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 text-lg font-bold text-white shadow-lg shadow-teal-500/30">
          م
        </div>
        <div>
          <p className="text-base font-semibold text-white">{t.brand}</p>
          <p className="text-xs text-slate-400">{t.brandSub}</p>
        </div>
      </div>

      <nav aria-label={t.mainNav} className="flex flex-col gap-1.5">
        {NAV_ITEMS.map((item) => (
          <div key={item.href} className="flex flex-col gap-1.5">
            {item.group === "settings" && (
              <p className="mt-3 border-t border-white/10 px-3.5 pt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                {t.nav.settings}
              </p>
            )}
            <Suspense fallback={null}>
              <NavLink item={item} variant="sidebar" />
            </Suspense>
          </div>
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-1.5">
        <LanguageToggle />
        <LogoutButton />
      </div>
    </aside>
  );
}
