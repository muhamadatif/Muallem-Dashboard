import { NextResponse } from "next/server";
import { getOverview } from "@/features/overview/server/overview.queries";

export async function GET() {
  return NextResponse.json(await getOverview());
}
