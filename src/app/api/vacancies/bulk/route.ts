import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { encodeSubjects } from "@/lib/subjects";

export async function PUT(req: Request) {
  const body = await req.json().catch(() => null);
  const ids = Array.isArray(body?.ids) ? body.ids.filter((x: unknown) => typeof x === "string") : [];
  if (ids.length === 0) return NextResponse.json({ message: "No ids" }, { status: 400 });
  const data: any = {};
  if (typeof body.subject === "string" && body.subject.trim()) {
    data.subject = encodeSubjects([body.subject.trim()]);
  }
  if (typeof body.status === "string") data.status = body.status;
  if (Object.keys(data).length === 0) return NextResponse.json({ message: "Nothing to update" }, { status: 400 });
  const result = await prisma.vacancy.updateMany({ where: { id: { in: ids } }, data });
  return NextResponse.json({ updated: result.count });
}