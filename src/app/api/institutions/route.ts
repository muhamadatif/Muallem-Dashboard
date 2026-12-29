import { NextResponse } from "next/server";
import { z } from "zod";
import { listInstitutions, createInstitution } from "@/features/schools/server/institutions.queries";

export async function GET() {
  return NextResponse.json(await listInstitutions());
}

const nullableDigits = (min: number, max: number) =>
  z.string().trim().transform((v) => {
    const d = v.replace(/\D/g, "");
    return d === "" ? null : d;
  }).refine((v) => v === null || (v.length >= min && v.length <= max)).nullable().optional();

const nullableTrimmed = (max: number) =>
  z.string().trim().transform((v) => (v === "" ? null : v))
    .refine((v) => v === null || v.length <= max).nullable().optional();

const createSchema = z.object({
  name: z.string().trim().min(1).max(200),
  type: z.string().trim().min(1).max(80).default("أخرى"),
  city: z.string().trim().min(1).max(120),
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

export async function POST(req: Request) {
  const parsed = createSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
  const created = await createInstitution(parsed.data);
  return NextResponse.json(created, { status: 201 });
}
