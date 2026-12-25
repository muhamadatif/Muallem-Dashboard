"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import Button from "@/components/ui/Button";
import GlassCard from "@/components/ui/GlassCard";
import { loginSchema, type LoginValues } from "../schemas/login.schema";
import { useLogin } from "../hooks/useLogin";
import { useLang } from "@/lib/i18n";

export default function LoginForm() {
  const router = useRouter();
  const { t } = useLang();
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { password: "" },
  });
  const mutation = useLogin(() => {
    router.replace("/");
    router.refresh();
  });

  const invalidPassword = mutation.isError;

  return (
    <GlassCard className="w-full max-w-sm p-8">
      <div className="mb-8 flex flex-col items-center gap-3 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-400 to-teal-600 text-white shadow-lg shadow-teal-500/30">
          <Lock aria-hidden="true" className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-semibold text-white">{t.login.title}</h1>
        <p className="text-sm text-slate-400">{t.login.subtitle}</p>
      </div>

      <form
        method="post"
        action="#"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit((values) => mutation.mutate(values))(e);
        }}
        className="flex flex-col gap-4"
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor="password" className="text-xs font-medium uppercase tracking-wider text-slate-400">
            {t.login.password}
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            aria-invalid={!!form.formState.errors.password || invalidPassword}
            aria-describedby={invalidPassword ? "login-error" : undefined}
            {...form.register("password")}
            className="h-11 rounded-xl border border-white/10 bg-slate-900/70 px-3.5 text-sm text-slate-100 outline-none transition hover:border-white/20 focus-visible:border-teal-400 focus-visible:ring-2 focus-visible:ring-teal-400/40 aria-[invalid=true]:border-rose-400"
          />
          {form.formState.errors.password && (
            <p className="text-xs text-rose-300">{form.formState.errors.password.message}</p>
          )}
          {invalidPassword && (
            <p id="login-error" role="alert" className="text-xs text-rose-300">
              {t.login.wrong}
            </p>
          )}
        </div>

        <Button type="submit" disabled={mutation.isPending} className="mt-2 w-full">
          {mutation.isPending ? t.login.submitting : t.login.submit}
        </Button>
      </form>
    </GlassCard>
  );
}
