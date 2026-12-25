import { NextResponse } from "next/server";
import { getInstitution } from "@/features/schools/server/institutions.queries";

type Params = Promise<{ id: string }>;

export async function GET(_req: Request, { params }: { params: Params }) {
  const { id } = await params;
  const inst = await getInstitution(id);
  if (!inst) return NextResponse.json({ message: "Not found" }, { status: 404 });
  return NextResponse.json(inst);
}
