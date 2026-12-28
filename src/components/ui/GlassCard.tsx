import { ReactNode } from "react";

type Props = { children: ReactNode; className?: string; "data-template-row"?: string };

export default function GlassCard({ children, className = "", ...rest }: Props) {
  return (
    <div
      {...rest}
      className={`rounded-2xl border border-white/10 bg-white/[0.04] shadow-xl shadow-black/20 backdrop-blur-xl ${className}`}
    >
      {children}
    </div>
  );
}
