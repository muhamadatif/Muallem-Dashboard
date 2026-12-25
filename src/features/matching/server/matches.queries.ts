import { prisma } from "@/lib/prisma";
import { scoreMatch } from "../utils/score";
import type { MatchRecord, MatchStatus, VacancyMatchTeacher } from "../types";

export const upsertMatch = async (teacherId: string, vacancyId: string, status?: MatchStatus) => {
  const [teacher, vacancy] = await Promise.all([
    prisma.teacher.findUniqueOrThrow({ where: { id: teacherId } }),
    prisma.vacancy.findUniqueOrThrow({ where: { id: vacancyId }, include: { school: true } } ),
  ]);
  const score = scoreMatch(teacher, vacancy);

  return prisma.match.upsert({
    where: { teacherId_vacancyId: { teacherId, vacancyId } },
    create: { teacherId, vacancyId, score, ...(status ? { status } : {}) },
    update: { score, ...(status ? { status } : {}) },
  });
};

import { decodeStages, formatStages } from "@/lib/stages";
import { decodeSubjects, formatSubjects } from "@/lib/subjects";
import { locationAliases, stageKeyOf } from "@/lib/options";

export const getVacancyMatches = async (vacancyId: string) => {
  const vacancy = await prisma.vacancy.findUnique({
    where: { id: vacancyId },
    include: { school: true },
  });
  if (!vacancy) return null;

  const matches = await prisma.match.findMany({
    where: { vacancyId },
    include: { teacher: true },
    orderBy: { createdAt: "desc" },
  });
  const appliedMatches = matches.filter((m) => m.status === "Applied");
  const appliedTeacherIds = new Set(appliedMatches.map((m) => m.teacherId));
  const matchedTeacherIds = new Set(matches.map((m) => m.teacherId));

  const stageKeys = decodeStages(vacancy.educationStage);
  const subjectKeys = decodeSubjects(vacancy.subject);
  const vacancyGovernorate = vacancy.school.city;

  const isMatchingTeacher = (teacher: (typeof matches)[number]["teacher"]) => {
    const teacherStage = stageKeyOf(teacher.educationStage);
    const stageMatch =
      stageKeys.length === 0 ||
      stageKeys.includes("all") ||
      stageKeys.includes("unspecified") ||
      (teacherStage !== null && stageKeys.includes(teacherStage));
    const subjectMatch =
      subjectKeys.length === 0 ||
      decodeSubjects(teacher.subjects).some((key) => subjectKeys.includes(key));
    const locationMatch = locationAliases(teacher.city).some((alias) =>
      locationAliases(vacancyGovernorate).includes(alias),
    );
    return stageMatch && subjectMatch && locationMatch;
  };

  const applied: VacancyMatchTeacher[] = appliedMatches.map((m) => ({
    id: m.teacher.id,
    fullName: m.teacher.fullName,
    phone: m.teacher.phone,
    subjects: m.teacher.subjects,
    educationStage: m.teacher.educationStage,
    yearsExperience: m.teacher.yearsExperience,
    cvUrl: m.teacher.cvUrl,
    applied: true,
    matching: isMatchingTeacher(m.teacher),
    matchId: m.id,
    matchStatus: m.status as MatchStatus,
  }));

  const candidateTeachers = await prisma.teacher.findMany({
    where: { id: { notIn: [...matchedTeacherIds] } },
  });

  const matching: VacancyMatchTeacher[] = candidateTeachers
    .filter((teacher) => isMatchingTeacher(teacher))
    .map((teacher) => ({
      id: teacher.id,
      fullName: teacher.fullName,
      phone: teacher.phone,
      subjects: teacher.subjects,
      educationStage: teacher.educationStage,
      yearsExperience: teacher.yearsExperience,
      cvUrl: teacher.cvUrl,
      applied: false,
      matching: true,
      matchId: null,
      matchStatus: null,
    }));

  return { vacancy, applied, matching };
};

export const listMatches = async (status?: string): Promise<MatchRecord[]> => {
  const matches = await prisma.match.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    include: { teacher: true, vacancy: { include: { school: true } } },
  });
  return matches.map((m) => ({
    id: m.id,
    status: m.status as MatchStatus,
    score: m.score,
    fee: m.fee,
    hiredAt: m.hiredAt ? m.hiredAt.toISOString() : null,
    reviewToken: m.reviewToken,
    createdAt: m.createdAt.toISOString(),
    teacher: {
      id: m.teacher.id,
      fullName: m.teacher.fullName,
      phone: m.teacher.phone,
      cvUrl: m.teacher.cvUrl,
      subjects: m.teacher.subjects,
      educationStage: m.teacher.educationStage,
      yearsExperience: m.teacher.yearsExperience,
    },
    vacancy: {
      id: m.vacancy.id,
      subject: m.vacancy.subject,
      educationStage: m.vacancy.educationStage,
      location: m.vacancy.location,
    },
    school: {
      id: m.vacancy.school.id,
      name: m.vacancy.school.name,
      city: m.vacancy.school.city,
      district: m.vacancy.school.district,
    },
  }));
};

export const deleteMatch = (id: string) => prisma.match.delete({ where: { id } });

export const setMatchStatus = async (id: string, status?: MatchStatus, fee?: number) => {
  const existing = await prisma.match.findUnique({ where: { id }, include: { vacancy: { include: { school: true } } } });
  if (!existing) return null;

  const data: Record<string, unknown> = {};
  if (status) {
    data.status = status;
    if (status === "Hired") {
      data.hiredAt = new Date();
      if (!existing.reviewToken) data.reviewToken = crypto.randomUUID();
    }
  }
  if (fee !== undefined) data.fee = fee;

  const updated = await prisma.match.update({ where: { id }, data });

  if (status === "Hired" && !existing.vacancy.school.freeHireUsed) {
    await prisma.school.update({
      where: { id: existing.vacancy.schoolId },
      data: { freeHireUsed: true, freeHireDate: new Date() },
    });
  }

  return updated;
};
