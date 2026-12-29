import { NextResponse } from "next/server";
import { z } from "zod";
import { listInstitutions, createInstitution } from "@/features/schools/server/institutions.queries";

export async function GET() {
  return NextResponse.json(await listInstitutions());
}

const createSchema = z.object({
  name: z.string().trim().min(1).max(200),
  type: z.string().trim().min(1).max(80).default("أخرى"),
  city: z.string().trim().min(1).max(120),
  district: z.string().trim().max(120).nullable().optional(),
  address: z.string().trim().max(500).nullable().optional(),
  phone: z.string().trim().transform((v) => { const d = v.replace(/\D/g, ""); return d === "" ? null : d; }).pipe(z.string().min(8).max(20).nullable()).optional(),
  phone2: z.string().trim().transform((v) => { const d = v.replace(/\D/g, ""); return d === "" ? null : d; }).pipe(z.string().max(20).nullable()).optional(),
  whatsapp: z.string().trim().transform((v) => { const d = v.replace(/\D/g, ""); return d === "" ? null : d; }).pipe(z.string().max(20).nullable()).optional(),
  email: z.string().trim().max(120).nullable().optional(),
  website: z.string().trim().transform((v) => v === "" ? null : v).pipe(z.string().max(300).nullable()).optional(),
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
