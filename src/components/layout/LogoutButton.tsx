"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { useLang } from "@/lib/i18n";

export default function LogoutButton() {
  const router = useRouter();
  const { t } = useLang();
  const { mutate, isPending } = useLogout(() => router.replace("/login"));

  return (
    <button
      type="button"
      onClick={() => mutate()}
      disabled={isPending}
      className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-rose-300 disabled:opacity-50"
    >
      <LogOut aria-hidden="true" className="h-4.5 w-4.5" />
      {isPending ? t.signingOut : t.signOut}
    </button>
  );
}
