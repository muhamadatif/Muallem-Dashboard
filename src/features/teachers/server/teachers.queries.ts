import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { del } from "@vercel/blob";
import { AVAILABILITY, locationAliases, optionAliases, optionEnglish, STAGES } from "@/lib/options";
import { encodeSubjects, subjectContains, subjectKeysForSearch } from "@/lib/subjects";
import { MIN_MATCH_SCORE, scoreMatch } from "@/features/matching/utils/score";
import { isTeacherMatchingVacancy } from "@/features/matching/utils/criteria";
import type { MatchStatus } from "@/features/matching/types";
import type { TeacherFilters, TeacherRecord } from "../types";
import type { TeacherCreatePayload } from "../schemas/teacher-create.schema";

const SUGGESTIONS_LIMIT = 5;

export const listTeachers = async (filters: TeacherFilters): Promise<TeacherRecord[]> => {
  const qSubjectKeys = filters.q ? subjectKeysForSearch(filters.q) : [];
  const where: Prisma.TeacherWhereInput = {
    ...(filters.governorate ? { city: { in: locationAliases(filters.governorate) } } : {}),
    ...(filters.district ? { district: { in: locationAliases(filters.district) } } : {}),
    ...(filters.stage ? { educationStage: { in: optionAliases(STAGES, filters.stage) } } : {}),
    ...(filters.subject ? { subjects: { contains: subjectContains(filters.subject) } } : {}),
    ...(filters.availability ? { availability: { in: optionAliases(AVAILABILITY, filters.availability) } } : {}),
    ...(filters.verified ? { verified: filters.verified === "yes" } : {}),
    ...(filters.q
      ? {
          OR: [
            { fullName: { contains: filters.q, mode: "insensitive" as const } },
            { subjects: { contains: filters.q, mode: "insensitive" as const } },
            ...qSubjectKeys.map((key) => ({ subjects: { contains: subjectContains(key) } })),
          ],
        }
      : {}),
  };

  const [teachers, openVacancies] = await Promise.all([
    prisma.teacher.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: { matches: { include: { vacancy: { include: { school: true } } } } },
    }),
    prisma.vacancy.findMany({ where: { status: "Open" }, include: { school: true } }),
  ]);

  return teachers.map((teacher) => {
    const matchedVacancyIds = new Set(teacher.matches.map((m) => m.vacancyId));

    const suggestions = openVacancies
      .filter((vacancy) => !matchedVacancyIds.has(vacancy.id))
      .map((vacancy) => ({
        id: vacancy.id,
        score: scoreMatch(teacher, vacancy),
        label: vacancy.school.name,
        sublabel: vacancy.subject,
        stage: vacancy.educationStage,
        city: vacancy.school.city,
        district: vacancy.school.district,
      }))
      .filter((candidate) => candidate.score >= MIN_MATCH_SCORE)
      .sort((a, b) => b.score - a.score)
      .slice(0, SUGGESTIONS_LIMIT);

    return {
      id: teacher.id,
      fullName: teacher.fullName,
      phone: teacher.phone,
      email: teacher.email,
      subjects: teacher.subjects,
      educationStage: teacher.educationStage,
      city: teacher.city,
      district: teacher.district,
      yearsExperience: teacher.yearsExperience,
      salaryMin: teacher.salaryMin,
      salaryMax: teacher.salaryMax,
      availability: teacher.availability,
      cvUrl: teacher.cvUrl,
      verified: teacher.verified,
      createdAt: teacher.createdAt.toISOString(),
      matches: teacher.matches.map((m) => ({
        id: m.id,
        status: m.status as MatchStatus,
        score: m.score,
        label: m.vacancy.school.name,
        sublabel: m.vacancy.subject,
        stage: m.vacancy.educationStage,
        vacancyId: m.vacancy.id,
        city: m.vacancy.school.city,
        district: m.vacancy.school.district,
        createdAt: m.createdAt.toISOString(),
      })),
      suggestions,
    };
  });
};

export const setTeacherVerified = (id: string, verified: boolean) =>
  prisma.teacher.update({ where: { id }, data: { verified } });

export const getTeacher = (id: string) =>
  prisma.teacher.findUnique({
    where: { id },
    include: { matches: { include: { vacancy: { include: { school: true } } } } },
  });

export const getTeacherRecord = async (id: string): Promise<TeacherRecord | null> => {
  const teacher = await getTeacher(id);
  if (!teacher) return null;
  const openVacancies = await prisma.vacancy.findMany({
    where: { status: "Open" },
    include: { school: true },
  });
  const matchedVacancyIds = new Set(teacher.matches.map((m) => m.vacancyId));
  const suggestions = openVacancies
    .filter((vacancy) => !matchedVacancyIds.has(vacancy.id))
    .filter((vacancy) => isTeacherMatchingVacancy(teacher, vacancy))
    .map((vacancy) => ({
      id: vacancy.id,
      score: scoreMatch(teacher, vacancy),
      label: vacancy.school.name,
      sublabel: vacancy.subject,
      stage: vacancy.educationStage,
      city: vacancy.school.city,
      district: vacancy.school.district,
    }))
    .sort((a, b) => b.score - a.score);
  return {
    id: teacher.id,
    fullName: teacher.fullName,
    phone: teacher.phone,
    email: teacher.email,
    subjects: teacher.subjects,
    educationStage: teacher.educationStage,
    city: teacher.city,
    district: teacher.district,
    yearsExperience: teacher.yearsExperience,
    salaryMin: teacher.salaryMin,
    salaryMax: teacher.salaryMax,
    availability: teacher.availability,
    cvUrl: teacher.cvUrl,
    verified: teacher.verified,
    createdAt: teacher.createdAt.toISOString(),
    matches: teacher.matches.map((m) => ({
      id: m.id,
      status: m.status as MatchStatus,
      score: m.score,
      label: m.vacancy.school.name,
      sublabel: m.vacancy.subject,
      stage: m.vacancy.educationStage,
      vacancyId: m.vacancy.id,
      city: m.vacancy.school.city,
      district: m.vacancy.school.district,
      createdAt: m.createdAt.toISOString(),
    })),
    suggestions,
  };
};

export const updateTeacher = (id: string, input: TeacherCreatePayload) =>
  prisma.teacher.update({
    where: { id },
    data: {
      fullName: input.fullName,
      phone: input.phone,
      email: input.email || null,
      subjects: encodeSubjects(input.subjects),
      educationStage: optionEnglish(STAGES, input.educationStage),
      city: input.governorate,
      district: input.city,
      yearsExperience: input.yearsExperience ?? 0,
      salaryMin: input.salaryMin,
      salaryMax: input.salaryMax,
      availability: optionEnglish(AVAILABILITY, input.availability),
    },
  });

export const deleteTeacher = async (id: string) => {
  const teacher = await prisma.teacher.findUnique({ where: { id }, select: { cvUrl: true } });
  if (teacher?.cvUrl) {
    try {
      await del(teacher.cvUrl, { token: process.env.BLOB_READ_WRITE_TOKEN });
    } catch (err) {
      console.error("cv blob delete failed", err);
    }
  }
  await prisma.match.deleteMany({ where: { teacherId: id } });
  return prisma.teacher.delete({ where: { id } });
};

export const findTeacherByPhone = (phone: string) =>
  prisma.teacher.findFirst({ where: { phone }, select: { id: true } });

export const createTeacher = (input: TeacherCreatePayload) =>
  prisma.teacher.create({
    data: {
      fullName: input.fullName,
      phone: input.phone,
      email: input.email || null,
      subjects: encodeSubjects(input.subjects),
      educationStage: optionEnglish(STAGES, input.educationStage),
      city: input.governorate,
      district: input.city,
      yearsExperience: input.yearsExperience ?? 0,
      salaryMin: input.salaryMin,
      salaryMax: input.salaryMax,
      availability: optionEnglish(AVAILABILITY, input.availability),
      cvUrl: input.cvUrl ?? null,
      verified: false,
    },
  });
