import { NextResponse } from "next/server";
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

export async function POST(req: Request) {
  const parsed = teacherCreateSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid payload", issues: parsed.error.issues }, { status: 400 });
  }
  if (await findTeacherByPhone(parsed.data.phone)) {
    return NextResponse.json({ message: "Phone already registered" }, { status: 409 });
  }
  const teacher = await createTeacher(parsed.data);
  return NextResponse.json(teacher, { status: 201 });
}

const patchSchema = z.object({ id: z.string().min(1), verified: z.boolean() });

export async function PATCH(req: Request) {
  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
  const teacher = await setTeacherVerified(parsed.data.id, parsed.data.verified);
  return NextResponse.json(teacher);
}
