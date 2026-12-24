import { prisma } from "@/lib/prisma";
import { scoreMatch } from "../utils/score";
import type { MatchStatus } from "../types";

export const upsertMatch = async (teacherId: string, vacancyId: string) => {
  const [teacher, vacancy] = await Promise.all([
    prisma.teacher.findUniqueOrThrow({ where: { id: teacherId } }),
    prisma.vacancy.findUniqueOrThrow({ where: { id: vacancyId }, include: { school: true } }),
  ]);
  const score = scoreMatch(teacher, vacancy);

  return prisma.match.upsert({
    where: { teacherId_vacancyId: { teacherId, vacancyId } },
    create: { teacherId, vacancyId, score },
    update: { score },
  });
};

export const setMatchStatus = (id: string, status: MatchStatus) =>
  prisma.match.update({ where: { id }, data: { status } });
