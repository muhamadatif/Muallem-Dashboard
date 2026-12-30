import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const all = url.searchParams.get("all") === "1";
  const subjects = await prisma.subject.findMany({
    where: all ? {} : { isActive: true },
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json(subjects.map((s) => ({
    id: s.id, key: s.key, labelAr: s.labelAr, labelEn: s.labelEn, aliases: s.aliases, sortOrder: s.sortOrder, isActive: s.isActive,
  })));
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body.labelAr !== "string" || !body.labelAr.trim()) {
    return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
  }
  const labelAr = body.labelAr.trim();
  const labelEn = (body.labelEn ?? labelAr).trim();
  const key = (body.key && String(body.key).trim()) || labelAr.toLowerCase().replace(/\s+/g, "-").slice(0, 40) + "-" + Date.now().toString(36);
  const sortOrder = typeof body.sortOrder === "number" ? body.sortOrder : await prisma.subject.count();
  const created = await prisma.subject.create({
    data: { key, labelAr, labelEn, aliases: Array.isArray(body.aliases) ? body.aliases : [], sortOrder, isActive: body.isActive !== false },
  });
  return NextResponse.json(created, { status: 201 });
}