import { prisma } from "@/lib/prisma";
import { formatSubjects } from "@/lib/subjects";
import type { MatchRecord } from "@/features/matching/types";

export type InstitutionRecord = {
  id: string;
  name: string;
  type: string;
  city: string;
  district: string | null;
  phone: string;
  email: string | null;
  verified: boolean;
  freeHireUsed: boolean;
  freeHireDate: string | null;
  createdAt: string;
  requestCount: number;
  hireCount: number;
  requests: {
    id: string;
    subject: string;
    educationStage: string;
    status: string;
    createdAt: string;
  }[];
  matches: MatchRecord[];
};

export const listInstitutions = async (): Promise<InstitutionRecord[]> => {
  const schools = await prisma.school.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      vacancies: { orderBy: { createdAt: "desc" }, include: { matches: { include: { teacher: true } } } },
    },
  });
  return schools.map((school) => {
    const allMatches = school.vacancies.flatMap((v) => v.matches.map((m) => ({ ...m, vacancy: v })));
    const hires = allMatches.filter((m) => m.status === "Hired").length;
    return {
      id: school.id,
      name: school.name,
      type: school.type,
      city: school.city,
      district: school.district,
      phone: school.phone,
      email: school.email,
      verified: school.verified,
      freeHireUsed: school.freeHireUsed,
      freeHireDate: school.freeHireDate ? school.freeHireDate.toISOString() : null,
      createdAt: school.createdAt.toISOString(),
      requestCount: school.vacancies.length,
      hireCount: hires,
      requests: school.vacancies.map((v) => ({
        id: v.id,
        subject: v.subject,
        educationStage: v.educationStage,
        status: v.status,
        createdAt: v.createdAt.toISOString(),
      })),
      matches: allMatches.map((m) => ({
        id: m.id,
        status: m.status as any,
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
          id: m.vacancy?.id ?? "",
          subject: m.vacancy?.subject ?? "",
          educationStage: m.vacancy?.educationStage ?? "",
          location: m.vacancy?.location ?? "",
        },
        school: {
          id: school.id,
          name: school.name,
          city: school.city,
          district: school.district,
        },
      })),
    };
  });
};

export const getInstitution = async (id: string): Promise<InstitutionRecord | null> => {
  const list = await listInstitutions();
  return list.find((x) => x.id === id) ?? null;
};
