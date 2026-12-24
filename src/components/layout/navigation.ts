import { BarChart3, GraduationCap, LayoutDashboard, School } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type NavItem = { href: string; labelKey: "overview" | "requests" | "teachers" | "reports"; icon: LucideIcon };

export const NAV_ITEMS: NavItem[] = [
  { href: "/", labelKey: "overview", icon: LayoutDashboard },
  { href: "/schools", labelKey: "requests", icon: School },
  { href: "/teachers", labelKey: "teachers", icon: GraduationCap },
  { href: "/reports", labelKey: "reports", icon: BarChart3 },
];
