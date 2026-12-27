import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { locationAliases, optionAliases, optionEnglish, SCHOOL_TYPES, STAGES } from "@/lib/options";
import { encodeSubjects, subjectContains, subjectKeysForSearch } from "@/lib/subjects";
import { encodeStages, stageMatchKeys } from "@/lib/stages";
import { MIN_MATCH_SCORE, scoreMatch } from "@/features/matching/utils/score";
import type { MatchStatus } from "@/features/matching/types";
import type { VacancyFilters, VacancyRecord } from "../types";
import type { SchoolRequestPayload } from "../schemas/school-create.schema";

const SUGGESTIONS_LIMIT = 5;

export const listVacancies = async (filters: VacancyFilters): Promise<VacancyRecord[]> => {
  const qSubjectKeys = filters.q ? subjectKeysForSearch(filters.q) : [];
  const schoolWhere: Prisma.SchoolWhereInput = {
    ...(filters.governorate ? { city: { in: locationAliases(filters.governorate) } } : {}),
    ...(filters.district ? { district: { in: locationAliases(filters.district) } } : {}),
    ...(filters.schoolType ? { type: { in: optionAliases(SCHOOL_TYPES, filters.schoolType) } } : {}),
    ...(filters.applicantType ? { applicantType: filters.applicantType } : {}),
  };

  const where: Prisma.VacancyWhereInput = {
    school: schoolWhere,
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.stage
      ? {
          AND: [
            {
              OR: [
                ...stageMatchKeys(filters.stage).map((key) => ({ educationStage: { contains: key } })),
                { educationStage: { in: optionAliases(STAGES, filters.stage) } },
              ],
            },
          ],
        }
      : {}),
    ...(filters.subject ? { subject: { contains: subjectContains(filters.subject) } } : {}),
    ...(filters.q
      ? {
          OR: [
            { subject: { contains: filters.q, mode: "insensitive" as const } },
            { school: { name: { contains: filters.q, mode: "insensitive" as const } } },
            ...qSubjectKeys.map((key) => ({ subject: { contains: subjectContains(key) } })),
          ],
        }
      : {}),
  };

  const [vacancies, teachers] = await Promise.all([
    prisma.vacancy.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: { school: true, matches: { include: { teacher: true } } },
    }),
    prisma.teacher.findMany({
      select: {
        id: true,
        fullName: true,
        subjects: true,
        educationStage: true,
        city: true,
        district: true,
        salaryMin: true,
        salaryMax: true,
      },
    }),
  ]);

  return vacancies.map((vacancy) => {
    const matchedTeacherIds = new Set(vacancy.matches.map((m) => m.teacherId));

    const suggestions = teachers
      .filter((teacher) => !matchedTeacherIds.has(teacher.id))
      .map((teacher) => ({
        id: teacher.id,
        score: scoreMatch(teacher, vacancy),
        label: teacher.fullName,
        sublabel: teacher.subjects,
      }))
      .filter((candidate) => candidate.score >= MIN_MATCH_SCORE)
      .sort((a, b) => b.score - a.score)
      .slice(0, SUGGESTIONS_LIMIT);

    return {
      id: vacancy.id,
      subject: vacancy.subject,
      level: vacancy.level,
      educationStage: vacancy.educationStage,
      location: vacancy.location,
      description: vacancy.description,
      requirements: vacancy.requirements,
      workingHours: vacancy.workingHours,
      startDate: vacancy.startDate ? vacancy.startDate.toISOString() : null,
      salaryMin: vacancy.salaryMin,
      salaryMax: vacancy.salaryMax,
      status: vacancy.status,
      createdAt: vacancy.createdAt.toISOString(),
      school: {
        id: vacancy.school.id,
        name: vacancy.school.name,
        type: vacancy.school.type,
        applicantType: (vacancy.school as any).applicantType,
        city: vacancy.school.city,
        district: vacancy.school.district,
        contactPerson: vacancy.school.contactPerson,
        phone: vacancy.school.phone,
        email: vacancy.school.email,
        freeHireUsed: (vacancy.school as any).freeHireUsed ?? false,
        freeHireDate: (vacancy.school as any).freeHireDate ? new Date((vacancy.school as any).freeHireDate).toISOString() : null,
      },
      matches: vacancy.matches.map((m) => ({
        id: m.id,
        status: m.status as MatchStatus,
        score: m.score,
        label: m.teacher.fullName,
        sublabel: m.teacher.subjects,
        stage: vacancy.educationStage,
        vacancyId: vacancy.id,
        city: vacancy.school.city,
        district: vacancy.school.district,
        createdAt: m.createdAt.toISOString(),
      })),
      suggestions,
    };
  });
};

export const setVacancyStatus = (id: string, status: string) =>
  prisma.vacancy.update({ where: { id }, data: { status } });

export const getVacancy = (id: string) =>
  prisma.vacancy.findUnique({ where: { id }, include: { school: true, matches: { include: { teacher: true } } } });

export const updateVacancyRequest = async (id: string, input: SchoolRequestPayload) => {
  const vacancy = await prisma.vacancy.findUnique({ where: { id }, include: { school: true } });
  if (!vacancy) return null;
  await prisma.school.update({
    where: { id: vacancy.schoolId },
    data: {
      name: input.schoolName,
      type: input.schoolType ? optionEnglish(SCHOOL_TYPES, input.schoolType) : vacancy.school.type,
      applicantType: input.applicantType,
      city: input.governorate,
      district: input.city,
      contactPerson: input.contactPerson || null,
      phone: input.phone,
      email: input.email || null,
    },
  });
  const nextSubject =
    input.subjects && input.subjects.length > 0
      ? encodeSubjects(input.subjects, input.subjects.includes("other") ? input.subjectOther : null)
      : vacancy.subject;
  const nextStage =
    input.educationStage && input.educationStage.length > 0
      ? encodeStages(input.educationStage)
      : vacancy.educationStage;
  return prisma.vacancy.update({
    where: { id },
    data: {
      subject: nextSubject,
      level: input.level || vacancy.level,
      educationStage: nextStage,
      location: input.location || vacancy.location,
      description: input.description || vacancy.description,
      requirements: input.requirements || vacancy.requirements,
      workingHours: input.workingHours || vacancy.workingHours,
      startDate: input.startDate ? new Date(input.startDate) : vacancy.startDate,
      salaryMin: input.salaryMin ?? vacancy.salaryMin,
      salaryMax: input.salaryMax ?? vacancy.salaryMax,
    },
  });
};

export const deleteVacancyRequest = async (id: string) => {
  const vacancy = await prisma.vacancy.findUnique({ where: { id } });
  if (!vacancy) return null;
  await prisma.match.deleteMany({ where: { vacancyId: id } });
  await prisma.vacancy.delete({ where: { id } });
  const remaining = await prisma.vacancy.count({ where: { schoolId: vacancy.schoolId } });
  if (remaining === 0) await prisma.school.delete({ where: { id: vacancy.schoolId } });
  return vacancy;
};

export const createSchoolRequest = async (input: SchoolRequestPayload) => {
  const vacancy = {
    subject: encodeSubjects(input.subjects, input.subjects.includes("other") ? input.subjectOther : null),
    level: input.level || null,
    educationStage: encodeStages(input.educationStage),
    location: input.location,
    description: input.description || null,
    requirements: input.requirements || null,
    workingHours: input.workingHours || null,
    startDate: input.startDate ? new Date(input.startDate) : null,
    salaryMin: input.salaryMin,
    salaryMax: input.salaryMax,
    status: "Open",
  };

  const existing = await prisma.school.findFirst({
    where: { name: input.schoolName, phone: input.phone },
    select: { id: true },
  });

  if (existing) {
    return prisma.vacancy.create({ data: { ...vacancy, schoolId: existing.id } });
  }

  return prisma.school.create({
    data: {
      name: input.schoolName,
      type: input.schoolType ? optionEnglish(SCHOOL_TYPES, input.schoolType) : "Other",
      applicantType: input.applicantType,
      city: input.governorate,
      district: input.city,
      contactPerson: input.contactPerson || null,
      phone: input.phone,
      email: input.email || null,
      verified: false,
      vacancies: { create: vacancy },
    },
  });
};
