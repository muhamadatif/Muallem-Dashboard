import { NextResponse } from "next/server";
import { z } from "zod";
import { setMatchStatus, upsertMatch } from "@/features/matching/server/matches.queries";
import { MATCH_STATUSES } from "@/features/matching/types";

const createSchema = z.object({ teacherId: z.string().min(1), vacancyId: z.string().min(1) });

export async function POST(req: Request) {
  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
  const match = await upsertMatch(parsed.data.teacherId, parsed.data.vacancyId);
  return NextResponse.json(match);
}

const updateSchema = z.object({ id: z.string().min(1), status: z.enum(MATCH_STATUSES) });

export async function PATCH(req: Request) {
  const parsed = updateSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
  const match = await setMatchStatus(parsed.data.id, parsed.data.status);
  return NextResponse.json(match);
}
