import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { DASHBOARD_COOKIE } from "@/features/auth/constants";

const loginSchema = z.object({ password: z.string().min(1) });

export async function POST(req: Request) {
  const parsed = loginSchema.safeParse(await req.json());
  const expected = process.env.DASHBOARD_PASSWORD;
  const token = process.env.DASHBOARD_SESSION_TOKEN;

  if (!parsed.success || !expected || !token || parsed.data.password !== expected) {
    return NextResponse.json({ message: "Invalid password" }, { status: 401 });
  }

  const store = await cookies();
  store.set(DASHBOARD_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return NextResponse.json({ ok: true });
}
