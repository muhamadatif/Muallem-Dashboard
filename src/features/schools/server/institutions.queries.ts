import { prisma } from "@/lib/prisma";
import { formatSubjects } from "@/lib/subjects";
import { optionKey, SCHOOL_TYPES } from "@/lib/options";
import type { MatchRecord } from "@/features/matching/types";

export type InstitutionRecord = {
  id: string;
  name: string;
  type: string;
  applicantType: string;
  city: string;
  district: string | null;
  address: string | null;
  phone: string | null;
  phone2: string | null;
  whatsapp: string | null;
  email: string | null;
  website: string | null;
  contactPerson: string | null;
  sourceUrl: string | null;
  verified: boolean;
  verifiedAt: string | null;
  notes: string | null;
  stages: string[];
  allStages: boolean;
  freeHireUsed: boolean;
  freeHireDate: string | null;
  createdAt: string;
  requestCount: number;
  openRequestCount: number;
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
    const openRequests = school.vacancies.filter((v) => v.status === "Open").length;
    return {
      id: school.id,
      name: school.name,
      type: optionKey(SCHOOL_TYPES, school.type),
      applicantType: school.applicantType,
      city: school.city,
      district: school.district,
      address: school.address,
      phone: school.phone,
      phone2: school.phone2,
      whatsapp: school.whatsapp,
      email: school.email,
      website: school.website,
      contactPerson: school.contactPerson,
      sourceUrl: school.sourceUrl,
      verified: school.verified,
      verifiedAt: school.verifiedAt ? school.verifiedAt.toISOString() : null,
      notes: school.notes,
      stages: school.stages,
      allStages: school.allStages,
      freeHireUsed: school.freeHireUsed,
      freeHireDate: school.freeHireDate ? school.freeHireDate.toISOString() : null,
      createdAt: school.createdAt.toISOString(),
      requestCount: school.vacancies.length,
      openRequestCount: openRequests,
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

export type InstitutionUpdateInput = Partial<{
  name: string;
  type: string;
  city: string;
  district: string | null;
  address: string | null;
  phone: string | null;
  phone2: string | null;
  whatsapp: string | null;
  email: string | null;
  website: string | null;
  contactPerson: string | null;
  sourceUrl: string | null;
  verified: boolean;
  notes: string | null;
  stages: string[];
  allStages: boolean;
}>;

export const createInstitution = async (data: InstitutionUpdateInput & { name: string; city: string; phone?: string | null }): Promise<InstitutionRecord> => {
  const school = await prisma.school.create({
    data: {
      name: data.name,
      type: data.type ?? "أخرى",
      applicantType: "institution",
      city: data.city,
      district: data.district ?? null,
      address: data.address ?? null,
      phone: data.phone ?? null,
      phone2: data.phone2 ?? null,
      whatsapp: data.whatsapp ?? null,
      email: data.email ?? null,
      website: data.website ?? null,
      contactPerson: data.contactPerson ?? null,
      sourceUrl: data.sourceUrl ?? null,
      verified: data.verified ?? false,
      verifiedAt: data.verified ? new Date() : null,
      notes: data.notes ?? null,
      stages: data.stages ?? [],
      allStages: data.allStages ?? false,
    },
  });
  const inst = await getInstitution(school.id);
  if (!inst) throw new Error("Failed to load created institution");
  return inst;
};

export const updateInstitution = async (id: string, data: InstitutionUpdateInput): Promise<InstitutionRecord | null> => {
  const existing = await prisma.school.findUnique({ where: { id } });
  if (!existing) return null;
  const verifiedAt =
    data.verified === true ? (existing.verifiedAt ?? new Date()) :
    data.verified === false ? null : existing.verifiedAt;
  await prisma.school.update({
    where: { id },
    data: {
      name: data.name ?? undefined,
      type: data.type ?? undefined,
      city: data.city ?? undefined,
      district: data.district === undefined ? undefined : data.district,
      address: data.address === undefined ? undefined : data.address,
      phone: data.phone === undefined ? undefined : data.phone,
      phone2: data.phone2 === undefined ? undefined : data.phone2,
      whatsapp: data.whatsapp === undefined ? undefined : data.whatsapp,
      email: data.email === undefined ? undefined : data.email,
      website: data.website === undefined ? undefined : data.website,
      contactPerson: data.contactPerson === undefined ? undefined : data.contactPerson,
      sourceUrl: data.sourceUrl === undefined ? undefined : data.sourceUrl,
      verified: data.verified ?? undefined,
      verifiedAt,
      notes: data.notes === undefined ? undefined : data.notes,
      stages: data.stages ?? undefined,
      allStages: data.allStages ?? undefined,
    },
  });
  return getInstitution(id);
};

export const deleteInstitution = async (id: string): Promise<{ ok: true } | { ok: false; reason: "has_requests"; requestCount: number }> => {
  const school = await prisma.school.findUnique({ where: { id }, include: { _count: { select: { vacancies: true } } } });
  if (!school) return { ok: false, reason: "has_requests", requestCount: 0 };
  if (school._count.vacancies > 0) return { ok: false, reason: "has_requests", requestCount: school._count.vacancies };
  await prisma.school.delete({ where: { id } });
  return { ok: true };
};

export const getInstitution = async (id: string): Promise<InstitutionRecord | null> => {
  const list = await listInstitutions();
  return list.find((x) => x.id === id) ?? null;
};
