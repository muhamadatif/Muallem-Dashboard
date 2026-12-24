import { ReactNode } from "react";
import { motion } from "framer-motion";
import GlassCard from "./GlassCard";
import { itemVariants } from "@/lib/motion";

type Props = {
  label: string;
  value: number | string;
  hint?: string;
  icon: ReactNode;
  accent?: "teal" | "amber" | "sky" | "emerald";
};

const accents = {
  teal: "from-teal-400/30 to-teal-500/5 text-teal-200",
  amber: "from-amber-400/30 to-amber-500/5 text-amber-200",
  sky: "from-sky-400/30 to-sky-500/5 text-sky-200",
  emerald: "from-emerald-400/30 to-emerald-500/5 text-emerald-200",
};

export default function StatCard({ label, value, hint, icon, accent = "teal" }: Props) {
  return (
    <motion.div variants={itemVariants}>
      <GlassCard className="relative overflow-hidden p-5">
        <div className={`absolute inset-x-0 top-0 h-24 bg-gradient-to-b ${accents[accent]} opacity-60`} />
        <div className="relative flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm text-slate-400">{label}</p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-white tabular-nums">{value}</p>
            {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
          </div>
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 ${accents[accent].split(" ").pop()}`}>
            {icon}
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
}
