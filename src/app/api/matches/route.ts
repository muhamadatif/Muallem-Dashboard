import { NextResponse } from "next/server";
import { z } from "zod";
import { deleteMatch, getVacancyMatches, listMatches, setMatchStatus, upsertMatch } from "@/features/matching/server/matches.queries";
import { MATCH_STATUSES } from "@/features/matching/types";

const createSchema = z.object({
  teacherId: z.string().min(1),
  vacancyId: z.string().min(1),
  status: z.enum(MATCH_STATUSES).optional(),
});

export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const vacancyId = sp.get("vacancyId");
  if (vacancyId) {
    const data = await getVacancyMatches(vacancyId);
    if (!data) return NextResponse.json({ message: "Not found" }, { status: 404 });
    return NextResponse.json(data);
  }
  const status = sp.get("status") ?? undefined;
  const data = await listMatches(status);
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
  const match = await upsertMatch(parsed.data.teacherId, parsed.data.vacancyId, parsed.data.status);
  return NextResponse.json(match);
}

const updateSchema = z
  .object({
    id: z.string().min(1),
    status: z.enum(MATCH_STATUSES).optional(),
    fee: z.number().int().nonnegative().optional(),
  })
  .refine((v) => v.status !== undefined || v.fee !== undefined, { message: "status or fee required" });

export async function DELETE(req: Request) {
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ message: "id is required" }, { status: 400 });
  await deleteMatch(id);
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: Request) {
  const parsed = updateSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
  const match = await setMatchStatus(parsed.data.id, parsed.data.status, parsed.data.fee);
  return NextResponse.json(match);
}
