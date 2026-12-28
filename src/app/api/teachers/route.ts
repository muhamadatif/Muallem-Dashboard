import { NextResponse } from "next/server";
import { del } from "@vercel/blob";
import { z } from "zod";
import { createTeacher, findTeacherByPhone, listTeachers, setTeacherVerified } from "@/features/teachers/server/teachers.queries";
import { teacherCreateSchema } from "@/features/teachers/schemas/teacher-create.schema";
import type { TeacherFilters } from "@/features/teachers/types";

export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const filters: TeacherFilters = {
    governorate: sp.get("governorate") ?? "",
    district: sp.get("district") ?? "",
    stage: sp.get("stage") ?? "",
    subject: sp.get("subject") ?? "",
    availability: sp.get("availability") ?? "",
    verified: sp.get("verified") ?? "",
    q: sp.get("q") ?? "",
  };
  return NextResponse.json(await listTeachers(filters));
}

const teacherCreateWithCvSchema = teacherCreateSchema.extend({ cvUrl: z.string().min(1) });

const discardCv = async (cvUrl?: string | null) => {
  if (!cvUrl) return;
  try {
    await del(cvUrl, { token: process.env.BLOB_READ_WRITE_TOKEN });
  } catch (err) {
    console.error("orphan cv blob delete failed", err);
  }
};

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = teacherCreateWithCvSchema.safeParse(body);
  if (!parsed.success) {
    await discardCv(typeof body === "object" && body ? (body as { cvUrl?: string }).cvUrl : null);
    return NextResponse.json({ message: "Invalid payload", issues: parsed.error.issues }, { status: 400 });
  }
  if (await findTeacherByPhone(parsed.data.phone)) {
    await discardCv(parsed.data.cvUrl);
    return NextResponse.json({ message: "Phone already registered" }, { status: 409 });
  }
  try {
    const teacher = await createTeacher(parsed.data);
    return NextResponse.json(teacher, { status: 201 });
  } catch (err) {
    await discardCv(parsed.data.cvUrl);
    throw err;
  }
}

const patchSchema = z.object({ id: z.string().min(1), verified: z.boolean() });

export async function PATCH(req: Request) {
  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
  const teacher = await setTeacherVerified(parsed.data.id, parsed.data.verified);
  return NextResponse.json(teacher);
}
