import { prisma } from "@/lib/prisma";
import type { OverviewData } from "../types";

export const getOverview = async (): Promise<OverviewData> => {
  const [
    teachers,
    unverifiedTeachers,
    schools,
    openVacancies,
    matches,
    hired,
    collectedPending,
    recentTeachers,
    recentVacancies,
  ] = await Promise.all([
    prisma.teacher.count(),
    prisma.teacher.count({ where: { verified: false } }),
    prisma.school.count(),
    prisma.vacancy.count({ where: { status: "Open" } }),
    prisma.match.count(),
    prisma.match.count({ where: { status: "Hired" } }),
    prisma.collectedRecord.count({ where: { status: "Pending" } }),
    prisma.teacher.findMany({ take: 5, orderBy: { createdAt: "desc" } }),
    prisma.vacancy.findMany({ take: 5, orderBy: { createdAt: "desc" }, include: { school: true } }),
  ]);

  return {
    stats: { teachers, unverifiedTeachers, schools, openVacancies, matches, hired, collectedPending },
    recentTeachers: recentTeachers.map((t) => ({
      id: t.id,
      fullName: t.fullName,
      subjects: t.subjects,
      city: t.city,
      educationStage: t.educationStage,
      verified: t.verified,
      createdAt: t.createdAt.toISOString(),
    })),
    recentVacancies: recentVacancies.map((v) => ({
      id: v.id,
      subject: v.subject,
      schoolName: v.school.name,
      city: v.school.city,
      status: v.status,
      createdAt: v.createdAt.toISOString(),
    })),
  };
};
