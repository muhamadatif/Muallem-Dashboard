import { NextResponse } from "next/server";
import { deleteVacancyRequest, getVacancy, updateVacancyRequest } from "@/features/schools/server/vacancies.queries";
import { schoolRequestSchema } from "@/features/schools/schemas/school-create.schema";

type Params = Promise<{ id: string }>;

export async function GET(_req: Request, { params }: { params: Params }) {
  const { id } = await params;
  const vacancy = await getVacancy(id);
  if (!vacancy) return NextResponse.json({ message: "Not found" }, { status: 404 });
  return NextResponse.json(vacancy);
}

export async function PUT(req: Request, { params }: { params: Params }) {
  const { id } = await params;
  const parsed = schoolRequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Invalid payload", issues: parsed.error.issues }, { status: 400 });
  const updated = await updateVacancyRequest(id, parsed.data);
  if (!updated) return NextResponse.json({ message: "Not found" }, { status: 404 });
  return NextResponse.json(updated);
}

export async function DELETE(_req: Request, { params }: { params: Params }) {
  const { id } = await params;
  await deleteVacancyRequest(id);
  return NextResponse.json({ ok: true });
}
