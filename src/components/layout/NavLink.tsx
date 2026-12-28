"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "@/lib/i18n";
import { NAV_ITEMS, type NavItem } from "./navigation";

type Props = { item: NavItem; variant: "sidebar" | "mobile" };

export default function NavLink({ item, variant }: Props) {
  const pathname = usePathname();
  const { t } = useLang();
  const activeHref = NAV_ITEMS.map((nav) => nav.href)
    .filter((href) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`)))
    .sort((a, b) => b.length - a.length)[0];
  const active = activeHref === item.href;
  const Icon = item.icon;

  const base =
    "group relative flex cursor-pointer items-center gap-3 rounded-xl text-sm font-medium transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400/60";
  const sidebarStyle = active
    ? "bg-gradient-to-r from-teal-500/25 to-teal-500/5 px-3.5 py-2.5 text-white ring-1 ring-teal-400/30"
    : "px-3.5 py-2.5 text-slate-400 hover:bg-white/5 hover:text-slate-100";
  const mobileStyle = active
    ? "bg-teal-500/20 px-3.5 py-2 text-teal-100 ring-1 ring-teal-400/30"
    : "px-3.5 py-2 text-slate-400 hover:text-slate-100";

  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={`${base} ${variant === "sidebar" ? sidebarStyle : mobileStyle} whitespace-nowrap`}
    >
      {variant === "sidebar" && active && (
        <span className="absolute inset-y-2 start-0 w-1 rounded-full bg-teal-400" aria-hidden="true" />
      )}
      <Icon aria-hidden="true" className="h-4.5 w-4.5 shrink-0" />
      {t.nav[item.labelKey]}
    </Link>
  );
}
