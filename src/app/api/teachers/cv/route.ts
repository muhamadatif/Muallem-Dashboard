import { NextResponse } from "next/server";
import { isValidCvFile } from "@/features/teachers/lib/cv";
import { storeCvBlob } from "@/features/teachers/server/cv-blob";

/** Uploads a CV before a teacher record exists (add-teacher form). */
export async function POST(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ message: "Invalid form data" }, { status: 400 });
  }
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ message: "Missing file" }, { status: 400 });
  }
  if (!isValidCvFile(file)) {
    return NextResponse.json(
      { message: "Only PDF, DOC and DOCX files up to 5 MB are allowed" },
      { status: 400 },
    );
  }
  try {
    return NextResponse.json(await storeCvBlob(file));
  } catch (err) {
    console.error("cv upload failed", err);
    return NextResponse.json({ message: "Upload failed" }, { status: 500 });
  }
}
