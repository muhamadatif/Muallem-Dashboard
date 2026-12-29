import { NextResponse } from "next/server";
import { getInstitution, updateInstitution, deleteInstitution } from "@/features/schools/server/institutions.queries";
import { z } from "zod";

type Params = Promise<{ id: string }>;

export async function GET(_req: Request, { params }: { params: Params }) {
  const { id } = await params;
  const inst = await getInstitution(id);
  if (!inst) return NextResponse.json({ message: "Not found" }, { status: 404 });
  return NextResponse.json(inst);
}

const nullableDigits = (min: number, max: number) =>
  z.string().trim().transform((v) => {
    const d = v.replace(/\D/g, "");
    return d === "" ? null : d;
  }).refine((v) => v === null || (v.length >= min && v.length <= max)).nullable().optional();

const nullableTrimmed = (max: number) =>
  z.string().trim().transform((v) => (v === "" ? null : v))
    .refine((v) => v === null || v.length <= max).nullable().optional();

const updateSchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  type: z.string().trim().min(1).max(80).optional(),
  city: z.string().trim().min(1).max(120).optional(),
  district: z.string().trim().max(120).nullable().optional(),
  address: z.string().trim().max(500).nullable().optional(),
  phone: nullableDigits(8, 20),
  phone2: nullableDigits(0, 20),
  whatsapp: nullableDigits(0, 20),
  email: z.string().trim().max(120).nullable().optional(),
  website: nullableTrimmed(300),
  contactPerson: z.string().trim().max(120).nullable().optional(),
  sourceUrl: z.string().trim().max(500).nullable().optional(),
  verified: z.boolean().optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
  stages: z.array(z.string()).optional(),
  allStages: z.boolean().optional(),
});

export async function DELETE(_req: Request, { params }: { params: Params }) {
  const { id } = await params;
  const result = await deleteInstitution(id);
  if (!result.ok) {
    return NextResponse.json({ message: "Has requests", hasRequests: true, requestCount: result.requestCount }, { status: 409 });
  }
  return NextResponse.json({ ok: true });
}

export async function PUT(req: Request, { params }: { params: Params }) {
  const { id } = await params;
  const parsed = updateSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
  const updated = await updateInstitution(id, parsed.data);
  if (!updated) return NextResponse.json({ message: "Not found" }, { status: 404 });
  return NextResponse.json(updated);
}
