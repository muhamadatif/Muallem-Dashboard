import { NextResponse } from "next/server";
import { commitBulkImport, dryRunBulkImport } from "@/features/import/server/bulk-import";

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    const mode = form.get("mode") === "commit" ? "commit" : "dry-run";

    if (!(file instanceof File)) {
      return NextResponse.json({ message: "اختر ملف CSV أولاً / Choose a CSV file" }, { status: 400 });
    }
    if (!file.name.toLowerCase().endsWith(".csv")) {
      return NextResponse.json({ message: "ملفات CSV فقط / CSV files only" }, { status: 400 });
    }

    const text = await file.text();
    const result = mode === "commit" ? await commitBulkImport(text) : await dryRunBulkImport(text);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "تعذّر استيراد الملف / Import failed";
    return NextResponse.json({ message }, { status: 400 });
  }
}
