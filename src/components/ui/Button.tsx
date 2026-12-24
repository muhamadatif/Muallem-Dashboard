import { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "ghost" | "outline";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  icon?: ReactNode;
};

const variants: Record<Variant, string> = {
  primary:
    "bg-gradient-to-r from-teal-500 to-teal-600 text-white shadow-lg shadow-teal-500/20 hover:shadow-teal-500/35 hover:-translate-y-px",
  ghost: "text-slate-300 hover:bg-white/10 hover:text-white",
  outline: "border border-teal-400/40 text-teal-200 hover:bg-teal-400/10",
};

export default function Button({ variant = "primary", icon, children, className = "", ...rest }: Props) {
  return (
    <button
      {...rest}
      className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition duration-200 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
    >
      {icon}
      {children}
    </button>
  );
}
