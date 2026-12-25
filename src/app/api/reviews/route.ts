import { NextResponse } from "next/server";
import { z } from "zod";
import { deleteReview, listReviews, setReviewStatus } from "@/features/reviews/server/reviews.queries";

export async function GET(req: Request) {
  const status = new URL(req.url).searchParams.get("status") ?? undefined;
  return NextResponse.json(await listReviews(status));
}

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["pending", "approved", "rejected"]),
});

export async function DELETE(req: Request) {
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ message: "id is required" }, { status: 400 });
  await deleteReview(id);
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: Request) {
  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
  const review = await setReviewStatus(parsed.data.id, parsed.data.status);
  return NextResponse.json(review);
}
