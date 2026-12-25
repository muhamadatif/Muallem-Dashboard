import { NextResponse } from "next/server";
import { get } from "@vercel/blob";
import { getTeacher } from "@/features/teachers/server/teachers.queries";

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
