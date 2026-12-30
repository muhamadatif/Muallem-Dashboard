import { BarChart3, BookOpen, Building2, GitMerge, GraduationCap, Handshake, LayoutDashboard, MessageSquare, MessageSquareText, School, Upload } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type NavItem = {
  href: string;
  labelKey:
    | "overview"
    | "requests"
    | "teachers"
    | "institutions"
    | "mergeInstitutions"
    | "matches"
    | "reviews"
    | "reports"
    | "import"
    | "settings"
    | "whatsappMessages"
  | "subjectsCatalog";
  icon: LucideIcon;
  group?: "settings";
};

export const NAV_ITEMS: NavItem[] = [
  { href: "/", labelKey: "overview", icon: LayoutDashboard },
  { href: "/requests", labelKey: "requests", icon: School },
  { href: "/teachers", labelKey: "teachers", icon: GraduationCap },
  { href: "/institutions", labelKey: "institutions", icon: Building2 },
  { href: "/institutions/merge", labelKey: "mergeInstitutions", icon: GitMerge },
  { href: "/matches", labelKey: "matches", icon: Handshake },
  { href: "/reviews", labelKey: "reviews", icon: MessageSquare },
  { href: "/reports", labelKey: "reports", icon: BarChart3 },
  { href: "/import", labelKey: "import", icon: Upload },
  { href: "/settings/whatsapp", labelKey: "whatsappMessages", icon: MessageSquareText, group: "settings" },
  { href: "/settings/subjects", labelKey: "subjectsCatalog", icon: BookOpen, group: "settings" },
];
