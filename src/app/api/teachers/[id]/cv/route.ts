import { NextResponse } from "next/server";
import { del, get, put } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { getTeacher } from "@/features/teachers/server/teachers.queries";
import { cvUploadedAt, isValidCvFile } from "@/features/teachers/lib/cv";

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

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-120) || "cv";
  const pathname = `cvs/${Date.now()}-${safeName}`;
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  try {
    const blob = await put(pathname, file, { access: "private", addRandomSuffix: false, token });
    await prisma.teacher.update({ where: { id }, data: { cvUrl: blob.pathname } });
    if (teacher.cvUrl && teacher.cvUrl !== blob.pathname) {
      try {
        await del(teacher.cvUrl, { token });
      } catch (err) {
        console.error("old cv blob delete failed", err);
      }
    }
    return NextResponse.json({ cvUrl: blob.pathname, uploadedAt: cvUploadedAt(blob.pathname) });
  } catch (err) {
    console.error("cv upload failed", err);
    return NextResponse.json({ message: "Upload failed" }, { status: 500 });
  }
}
