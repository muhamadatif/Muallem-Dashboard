import { ReactNode } from "react";
import GlassCard from "./GlassCard";

type Props = { title: string; description?: string; icon: ReactNode };

export default function EmptyState({ title, description, icon }: Props) {
  return (
    <GlassCard className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5 text-teal-300">{icon}</div>
      <p className="text-base font-semibold text-slate-100">{title}</p>
      {description && <p className="max-w-sm text-sm text-slate-400">{description}</p>}
    </GlassCard>
  );
}
