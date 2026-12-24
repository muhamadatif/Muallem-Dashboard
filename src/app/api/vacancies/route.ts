import { NextResponse } from "next/server";
import { z } from "zod";
import { createSchoolRequest, listVacancies, setVacancyStatus } from "@/features/schools/server/vacancies.queries";
import { schoolRequestSchema } from "@/features/schools/schemas/school-create.schema";
import type { VacancyFilters } from "@/features/schools/types";

export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const filters: VacancyFilters = {
    governorate: sp.get("governorate") ?? "",
    district: sp.get("district") ?? "",
    stage: sp.get("stage") ?? "",
    subject: sp.get("subject") ?? "",
    schoolType: sp.get("schoolType") ?? "",
    status: sp.get("status") ?? "",
    q: sp.get("q") ?? "",
    applicantType: sp.get("applicantType") ?? "",
  };
  return NextResponse.json(await listVacancies(filters));
}

export async function POST(req: Request) {
  const parsed = schoolRequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid payload", issues: parsed.error.issues }, { status: 400 });
  }
  const created = await createSchoolRequest(parsed.data);
  return NextResponse.json(created, { status: 201 });
}

const patchSchema = z.object({ id: z.string().min(1), status: z.enum(["Open", "Closed"]) });

export async function PATCH(req: Request) {
  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
  const vacancy = await setVacancyStatus(parsed.data.id, parsed.data.status);
  return NextResponse.json(vacancy);
}
