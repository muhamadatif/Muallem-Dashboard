"use client";

import Badge, { type Tone } from "@/components/ui/Badge";
import { useLang } from "@/lib/i18n";
import type { MatchStatus } from "../types";

const tones: Record<MatchStatus, Tone> = {
  Applied: "sky",
  Proposed: "sky",
  Introduced: "amber",
  TeacherAccepted: "amber",
  Paid: "emerald",
  Hired: "emerald",
  Declined: "rose",
};

export const matchStatusKey = {
  Applied: "applied",
  Proposed: "proposed",
  Introduced: "introduced",
  TeacherAccepted: "teacherAccepted",
  Paid: "paid",
  Hired: "hired",
  Declined: "declined",
} as const;

export default function MatchStatusBadge({ status }: { status: MatchStatus }) {
  const { t } = useLang();
  return <Badge tone={tones[status]}>{t.matches[matchStatusKey[status]]}</Badge>;
}
