import { NextRequest, NextResponse } from "next/server";
import { DASHBOARD_COOKIE } from "@/features/auth/constants";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/auth")) return NextResponse.next();

  const session = request.cookies.get(DASHBOARD_COOKIE)?.value;
  const token = process.env.DASHBOARD_SESSION_TOKEN;
  const authenticated = !!session && !!token && session === token;

  if (pathname === "/login") {
    return authenticated ? NextResponse.redirect(new URL("/", request.url)) : NextResponse.next();
  }

  if (authenticated) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.redirect(new URL("/login", request.url));
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
