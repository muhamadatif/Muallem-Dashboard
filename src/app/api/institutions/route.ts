import { NextResponse } from "next/server";
import { listInstitutions } from "@/features/schools/server/institutions.queries";

export async function GET() {
  return NextResponse.json(await listInstitutions());
}
