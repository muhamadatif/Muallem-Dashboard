"use client";

import { motion } from "framer-motion";
import GlassCard from "@/components/ui/GlassCard";
import type { Count } from "../types";

type Props = {
  title: string;
  description: string;
  items: Count[];
  emptyLabel?: string;
  gradient?: string;
};

export default function BarList({
  title,
  description,
  items,
  emptyLabel = "No data yet",
  gradient = "from-teal-400 to-teal-600",
}: Props) {
  const max = Math.max(1, ...items.map((i) => i.count));
  const total = items.reduce((sum, i) => sum + i.count, 0);

  return (
    <GlassCard className="flex flex-col gap-5 p-5 sm:p-6">
      <div>
        <h2 className="text-base font-semibold text-white">{title}</h2>
        <p className="text-sm text-slate-400">{description}</p>
      </div>

      {items.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-400">{emptyLabel}</p>
      ) : (
        <ul className="flex flex-col gap-3.5">
          {items.map((item, index) => {
            const share = Math.round((item.count / (total || 1)) * 100);
            return (
              <li key={item.label} className="flex flex-col gap-1.5" title={`${item.label}: ${item.count} (${share}%)`}>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="truncate text-slate-200">{item.label}</span>
                  <span className="shrink-0 tabular-nums text-slate-400">
                    {item.count} <span className="text-slate-500">· {share}%</span>
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                  <motion.div
                    className={`h-full rounded-full bg-gradient-to-r ${gradient}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${(item.count / max) * 100}%` }}
                    transition={{ duration: 0.8, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </GlassCard>
  );
}
