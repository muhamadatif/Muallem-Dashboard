import { prisma } from "@/lib/prisma";
import { locationAliases, STAGES } from "@/lib/options";
import { decodeSubjects } from "@/lib/subjects";
import type { Count, DailySubmission, ReportsData } from "../types";

const SUBMISSION_DAYS = 14;
const TOP_SUBJECTS = 8;

const toDateKey = (date: Date) => date.toISOString().slice(0, 10);

const countBy = (values: string[]): Count[] => {
  const map = new Map<string, number>();
  for (const value of values) map.set(value, (map.get(value) ?? 0) + 1);
  return [...map.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);
};

export const getReports = async (): Promise<ReportsData> => {
  const [teachers, schools, vacancies, matches] = await Promise.all([
    prisma.teacher.findMany({ select: { subjects: true, city: true, educationStage: true, verified: true, createdAt: true } }),
    prisma.school.count(),
    prisma.vacancy.findMany({ select: { subject: true, status: true, createdAt: true } }),
    prisma.match.findMany({ select: { status: true } }),
  ]);

  const byGovernorate = countBy(teachers.map((t) => locationAliases(t.city)[0]));

  const byStage = countBy(
    teachers.map((t) => {
      const stage = STAGES.find((s) => s.ar === t.educationStage || s.en === t.educationStage);
      return stage ? stage.ar : t.educationStage;
    }),
  );

  const subjects = [
    ...teachers.flatMap((t) => decodeSubjects(t.subjects)),
    ...vacancies.flatMap((v) => decodeSubjects(v.subject)),
  ];
  const topSubjects = countBy(subjects).slice(0, TOP_SUBJECTS);

  const matchesByStatus = countBy(matches.map((m) => m.status));

  const today = new Date();
  const days: DailySubmission[] = Array.from({ length: SUBMISSION_DAYS }, (_, i) => {
    const date = new Date(today);
    date.setUTCDate(today.getUTCDate() - (SUBMISSION_DAYS - 1 - i));
    return { date: toDateKey(date), teachers: 0, vacancies: 0 };
  });
  const dayIndex = new Map(days.map((d, i) => [d.date, i]));

  for (const t of teachers) {
    const index = dayIndex.get(toDateKey(t.createdAt));
    if (index !== undefined) days[index].teachers += 1;
  }
  for (const v of vacancies) {
    const index = dayIndex.get(toDateKey(v.createdAt));
    if (index !== undefined) days[index].vacancies += 1;
  }

  return {
    kpis: {
      teachers: teachers.length,
      verifiedTeachers: teachers.filter((t) => t.verified).length,
      schools,
      openVacancies: vacancies.filter((v) => v.status === "Open").length,
      matches: matches.length,
      hired: matches.filter((m) => m.status === "Hired").length,
    },
    byGovernorate,
    byStage,
    topSubjects,
    matchesByStatus,
    submissionsByDay: days,
  };
};
