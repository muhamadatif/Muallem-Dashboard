import { prisma } from "@/lib/prisma";
import { normalizeArabic } from "@/lib/governorates";

/** Known duplicate institution families reported by the operations team. */
const FAMILY_KEYWORDS: { key: string; pattern: RegExp }[] = [
  { key: "westview", pattern: /westview/i },
  { key: "scholars", pattern: /scholars\s+international/i },
  { key: "kings-crown", pattern: /king'?s\s+school.*crown/i },
  { key: "green-valley", pattern: /green\s+valley/i },
  { key: "kenana", pattern: /kenana/i },
  { key: "westcliff", pattern: /westcliff/i },
  { key: "cadmus", pattern: /cadmus/i },
];

const groupKeyOf = (name: string): string => {
  for (const family of FAMILY_KEYWORDS) {
    if (family.pattern.test(name)) return `family:${family.key}`;
  }
  return `name:${normalizeArabic(name).replace(/[^\p{L}\p{N}\s]/gu, "").replace(/\s+/g, " ").trim()}`;
};

export type MergeSchoolInfo = {
  id: string;
  name: string;
  type: string;
  city: string;
  phone: string | null;
  email: string | null;
  contactPerson: string | null;
  vacancies: number;
  matches: number;
  testimonials: number;
  createdAt: string;
};

export type MergeGroup = {
  key: string;
  keepId: string;
  schools: MergeSchoolInfo[];
  duplicateIds: string[];
  totals: { vacancies: number; matches: number; testimonials: number };
};

export const getMergePreview = async (): Promise<MergeGroup[]> => {
  const [schools, matches] = await Promise.all([
    prisma.school.findMany({
      include: { vacancies: { select: { id: true } }, testimonials: { select: { id: true } } },
      orderBy: { createdAt: "asc" },
    }),
    prisma.match.findMany({ select: { id: true, vacancy: { select: { schoolId: true } } } }),
  ]);

  const matchesBySchool = new Map<string, number>();
  for (const m of matches) {
    const id = m.vacancy.schoolId;
    matchesBySchool.set(id, (matchesBySchool.get(id) ?? 0) + 1);
  }

  const groups = new Map<string, MergeSchoolInfo[]>();
  for (const school of schools) {
    const key = groupKeyOf(school.name);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push({
      id: school.id,
      name: school.name,
      type: school.type,
      city: school.city,
      phone: school.phone,
      email: school.email,
      contactPerson: school.contactPerson,
      vacancies: school.vacancies.length,
      matches: matchesBySchool.get(school.id) ?? 0,
      testimonials: school.testimonials.length,
      createdAt: school.createdAt.toISOString(),
    });
  }

  return [...groups.entries()]
    .filter(([, items]) => items.length > 1)
    .map(([key, items]) => {
      const sorted = [...items].sort(
        (a, b) => b.vacancies - a.vacancies || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id),
      );
      const [keep, ...duplicates] = sorted;
      return {
        key,
        keepId: keep.id,
        schools: sorted,
        duplicateIds: duplicates.map((s) => s.id),
        totals: {
          vacancies: duplicates.reduce((sum, s) => sum + s.vacancies, 0),
          matches: duplicates.reduce((sum, s) => sum + s.matches, 0),
          testimonials: duplicates.reduce((sum, s) => sum + s.testimonials, 0),
        },
      };
    })
    .sort((a, b) => b.totals.vacancies - a.totals.vacancies || a.schools[0].name.localeCompare(b.schools[0].name));
};

export const mergeInstitutions = async (keepId: string, duplicateIds: string[]) => {
  const uniqueDuplicates = [...new Set(duplicateIds)].filter((id) => id !== keepId);
  if (!uniqueDuplicates.length) throw new Error("No duplicate institutions selected");

  const existing = await prisma.school.findMany({
    where: { id: { in: [keepId, ...uniqueDuplicates] } },
    select: { id: true, phone: true, email: true, contactPerson: true, type: true },
  });
  if (existing.length !== uniqueDuplicates.length + 1) throw new Error("Institution not found");

  const keep = existing.find((s) => s.id === keepId)!;
  let vacanciesMoved = 0;
  let testimonialsMoved = 0;

  await prisma.$transaction(async (tx) => {
    const fill: { phone?: string; email?: string; contactPerson?: string; type?: string } = {};
    if (!keep.phone) {
      const withPhone = uniqueDuplicates
        .map((id) => existing.find((s) => s.id === id))
        .find((s) => s?.phone);
      if (withPhone?.phone) fill.phone = withPhone.phone;
    }
    if (!keep.email) {
      const withEmail = uniqueDuplicates
        .map((id) => existing.find((s) => s.id === id))
        .find((s) => s?.email);
      if (withEmail?.email) fill.email = withEmail.email;
    }
    if (!keep.contactPerson) {
      const withContact = uniqueDuplicates
        .map((id) => existing.find((s) => s.id === id))
        .find((s) => s?.contactPerson);
      if (withContact?.contactPerson) fill.contactPerson = withContact.contactPerson;
    }
    if (keep.type === "Other") {
      const typed = uniqueDuplicates
        .map((id) => existing.find((s) => s.id === id))
        .find((s) => s?.type && s.type !== "Other");
      if (typed?.type) fill.type = typed.type;
    }
    if (Object.keys(fill).length) await tx.school.update({ where: { id: keepId }, data: fill });

    for (const duplicateId of uniqueDuplicates) {
      const vacancies = await tx.vacancy.updateMany({
        where: { schoolId: duplicateId },
        data: { schoolId: keepId },
      });
      vacanciesMoved += vacancies.count;
      const testimonials = await tx.testimonial.updateMany({
        where: { institutionId: duplicateId },
        data: { institutionId: keepId },
      });
      testimonialsMoved += testimonials.count;
      await tx.school.delete({ where: { id: duplicateId } });
    }
  });

  return { kept: keepId, merged: uniqueDuplicates.length, vacanciesMoved, testimonialsMoved };
};
