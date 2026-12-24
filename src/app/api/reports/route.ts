import { NextResponse } from "next/server";
import { getReports } from "@/features/reports/server/reports.queries";

export async function GET() {
  return NextResponse.json(await getReports());
}
