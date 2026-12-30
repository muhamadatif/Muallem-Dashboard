import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Params = Promise<{ id: string }>;

export async function GET(_req: Request, { params }: { params: Params }) {
  const { id } = await params;
  const s = await prisma.subject.findUnique({ where: { id } });
  if (!s) return NextResponse.json({ message: "Not found" }, { status: 404 });
  return NextResponse.json(s);
}

export async function PUT(req: Request, { params }: { params: Params }) {
  const { id } = await params;
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
  const data: any = {};
  if (typeof body.labelAr === "string") data.labelAr = body.labelAr.trim();
  if (typeof body.labelEn === "string") data.labelEn = body.labelEn.trim();
  if (Array.isArray(body.aliases)) data.aliases = body.aliases;
  if (typeof body.sortOrder === "number") data.sortOrder = body.sortOrder;
  if (typeof body.isActive === "boolean") data.isActive = body.isActive;
  if (typeof body.key === "string" && body.key.trim()) data.key = body.key.trim();
  const updated = await prisma.subject.update({ where: { id }, data });
  return NextResponse.json(updated);
}

export async function DELETE(_req: Request, { params }: { params: Params }) {
  const { id } = await params;
  await prisma.subject.update({ where: { id }, data: { isActive: false } });
  return NextResponse.json({ ok: true });
}