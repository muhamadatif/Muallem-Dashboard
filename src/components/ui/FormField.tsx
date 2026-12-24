import type { ReactNode } from "react";

export const inputClass =
  "h-11 w-full rounded-xl border border-white/10 bg-slate-900/70 px-3.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 hover:border-white/20 focus-visible:border-teal-400 focus-visible:ring-2 focus-visible:ring-teal-400/40 aria-[invalid=true]:border-rose-400/60";

type Props = {
  label: string;
  htmlFor?: string;
  error?: string;
  className?: string;
  children: ReactNode;
};

export default function FormField({ label, htmlFor, error, className = "", children }: Props) {
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <label htmlFor={htmlFor} className="text-xs font-medium uppercase tracking-wider text-slate-400">
        {label}
      </label>
      {children}
      {error && <p className="text-xs text-rose-300">{error}</p>}
    </div>
  );
}
