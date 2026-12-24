import { ReactNode } from "react";

export type Tone = "teal" | "amber" | "emerald" | "rose" | "slate" | "sky";

type Props = { tone?: Tone; children: ReactNode; className?: string };

const tones: Record<Tone, string> = {
  teal: "bg-teal-400/15 text-teal-200 ring-teal-400/30",
  amber: "bg-amber-400/15 text-amber-200 ring-amber-400/30",
  emerald: "bg-emerald-400/15 text-emerald-200 ring-emerald-400/30",
  rose: "bg-rose-400/15 text-rose-200 ring-rose-400/30",
  slate: "bg-white/10 text-slate-300 ring-white/15",
  sky: "bg-sky-400/15 text-sky-200 ring-sky-400/30",
};

export default function Badge({ tone = "slate", children, className = "" }: Props) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
