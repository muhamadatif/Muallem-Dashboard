import { NextResponse } from "next/server";
import { dryRunSchoolImport, commitSchoolImport } from "@/features/schools/server/schools-import";

export async function POST(req: Request) {
  const form = await req.formData();
  const file = form.get("file");
  const mode = String(form.get("mode") ?? "dry-run");
  if (!(file instanceof File)) return NextResponse.json({ message: "No file" }, { status: 400 });
  const text = await file.text();
  if (mode === "commit") {
    const result = await commitSchoolImport(text);
    return NextResponse.json({ ...result, stats: { created: result.created, missingPhoneCount: result.missingPhoneCount, missingStageCount: result.missingStageCount } });
  }
  const result = await dryRunSchoolImport(text);
  return NextResponse.json(result);
}
