import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { DASHBOARD_COOKIE } from "@/features/auth/constants";

export async function POST() {
  const store = await cookies();
  store.delete(DASHBOARD_COOKIE);
  return NextResponse.json({ ok: true });
}
