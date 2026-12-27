import { NextResponse } from "next/server";
import { getMergePreview, mergeInstitutions } from "@/features/institutions/server/merge";

export async function GET() {
  const groups = await getMergePreview();
  return NextResponse.json({ groups });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const keepId = typeof body?.keepId === "string" ? body.keepId : "";
    const duplicateIds = Array.isArray(body?.duplicateIds)
      ? body.duplicateIds.filter((id: unknown): id is string => typeof id === "string")
      : [];
    if (!keepId || !duplicateIds.length) {
      return NextResponse.json({ message: "keepId and duplicateIds are required" }, { status: 400 });
    }
    const result = await mergeInstitutions(keepId, duplicateIds);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ message: (err as Error).message || "Merge failed" }, { status: 400 });
  }
}
