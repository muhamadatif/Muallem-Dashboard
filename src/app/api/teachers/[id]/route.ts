import { NextResponse } from "next/server";
import { deleteTeacher, getTeacherRecord, updateTeacher } from "@/features/teachers/server/teachers.queries";
import { teacherCreateSchema } from "@/features/teachers/schemas/teacher-create.schema";

type Params = Promise<{ id: string }>;

export async function GET(_req: Request, { params }: { params: Params }) {
  const { id } = await params;
  const teacher = await getTeacherRecord(id);
  if (!teacher) return NextResponse.json({ message: "Not found" }, { status: 404 });
  return NextResponse.json(teacher);
}

export async function PUT(req: Request, { params }: { params: Params }) {
  const { id } = await params;
  const parsed = teacherCreateSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Invalid payload", issues: parsed.error.issues }, { status: 400 });
  const teacher = await updateTeacher(id, parsed.data);
  return NextResponse.json(teacher);
}

export async function DELETE(_req: Request, { params }: { params: Params }) {
  const { id } = await params;
  await deleteTeacher(id);
  return NextResponse.json({ ok: true });
}
