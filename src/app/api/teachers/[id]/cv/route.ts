import { NextResponse } from "next/server";
import { get } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { getTeacher } from "@/features/teachers/server/teachers.queries";
import { cvUploadedAt, isValidCvFile } from "@/features/teachers/lib/cv";
import { storeCvBlob } from "@/features/teachers/server/cv-blob";

type Params = Promise<{ id: string }>;

export async function GET(_req: Request, { params }: { params: Params }) {
  const { id } = await params;
  const teacher = await getTeacher(id);
  if (!teacher?.cvUrl) return NextResponse.json({ message: "Not found" }, { status: 404 });

  const result = await get(teacher.cvUrl, { access: "private" });
  if (!result || result.statusCode !== 200 || !result.stream) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  const filename = teacher.cvUrl.split("/").pop() || "cv";
  return new NextResponse(result.stream, {
    status: 200,
    headers: {
      "Content-Type": result.blob.contentType || "application/octet-stream",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}

export async function POST(req: Request, { params }: { params: Params }) {
  const { id } = await params;
  const teacher = await getTeacher(id);
  if (!teacher) return NextResponse.json({ message: "Not found" }, { status: 404 });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ message: "Invalid form data" }, { status: 400 });
  }
  const file = form.get("file");
  if (!(file instanceof File) || !isValidCvFile(file)) {
    return NextResponse.json(
      { message: "Only PDF, DOC and DOCX files up to 5 MB are allowed" },
      { status: 400 },
    );
  }

  try {
    const stored = await storeCvBlob(file, teacher.cvUrl);
    if (!stored) {
      return NextResponse.json(
        { message: "Only PDF, DOC and DOCX files up to 5 MB are allowed" },
        { status: 400 },
      );
    }
    await prisma.teacher.update({ where: { id }, data: { cvUrl: stored.cvUrl } });
    return NextResponse.json(stored);
  } catch (err) {
    console.error("cv upload failed", err);
    return NextResponse.json({ message: "Upload failed" }, { status: 500 });
  }
}
