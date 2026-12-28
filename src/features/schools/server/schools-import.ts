import { prisma } from "@/lib/prisma";
import { normalizeArabic } from "@/features/import/server/bulk-import";
import { governoratesAr, governoratesEn } from "@/lib/governorates";

export type SchoolImportDryRun = {
  stats: { totalRows: number; newCount: number; duplicateCount: number; invalidCount: number };
  preview: { rowNumber: number; name: string; governorate: string; status: "new" | "duplicate" | "invalid" }[];
};

const clean = (v?: string) => (v ?? "").replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim();

const normalizeGov = (raw: string): string | null => {
  const n = normalizeArabic(raw);
  if (!n) return null;
  const idxAr = governoratesAr.findIndex((g) => normalizeArabic(g) === n);
  if (idxAr >= 0) return governoratesAr[idxAr];
  const idxEn = governoratesEn.findIndex((g) => normalizeArabic(g) === n);
  if (idxEn >= 0) return governoratesAr[idxEn];
  return null;
};

const mapStage = (token: string): string | null => {
  const t = token.trim().toLowerCase();
  if (!t) return null;
  if (["nursery", "حضانة"].includes(t)) return "nursery";
  if (["primary", "ابتدائي"].includes(t)) return "primary";
  if (["prep", "preparatory", "إعدادي"].includes(t)) return "prep";
  if (["secondary", "ثانوي"].includes(t)) return "secondary";
  if (["all", "جميع", "جميع المراحل", "all stages"].includes(t)) return "all";
  return null;
};

const parseStages = (raw: string): { stages: string[]; allStages: boolean } => {
  const tokens = raw.split(/[;،,]/).map((x) => x.trim()).filter(Boolean);
  const stages = new Set<string>();
  let allStages = false;
  for (const tok of tokens) {
    const k = mapStage(tok);
    if (k === "all") allStages = true;
    else if (k) stages.add(k);
  }
  return { stages: [...stages], allStages };
};

export const dryRunSchoolImport = async (csvText: string): Promise<SchoolImportDryRun> => {
  const { parseCsv } = await import("@/features/import/server/bulk-import");
  const rows = parseCsv(csvText);
  const existing = await prisma.school.findMany({ select: { id: true, name: true, city: true } });
  const existingKeys = new Set(existing.map((s) => `${normalizeArabic(s.name)}|${normalizeArabic(s.city)}`));
  const preview: SchoolImportDryRun["preview"] = [];
  let newCount = 0, duplicateCount = 0, invalidCount = 0;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowNumber = i + 2;
    const name = clean(row.name);
    const govRaw = clean(row.governorate);
    const gov = normalizeGov(govRaw);
    if (!name || !gov) {
      invalidCount++;
      preview.push({ rowNumber, name: name || "(empty)", governorate: govRaw, status: "invalid" });
      continue;
    }
    const key = `${normalizeArabic(name)}|${normalizeArabic(gov)}`;
    const isDup = existingKeys.has(key);
    if (isDup) duplicateCount++;
    else newCount++;
    preview.push({ rowNumber, name, governorate: gov, status: isDup ? "duplicate" : "new" });
  }
  return {
    stats: { totalRows: rows.length, newCount, duplicateCount, invalidCount },
    preview: preview.slice(0, 50),
  };
};

export const commitSchoolImport = async (csvText: string): Promise<{ created: number }> => {
  const { parseCsv } = await import("@/features/import/server/bulk-import");
  const rows = parseCsv(csvText);
  const existing = await prisma.school.findMany({ select: { name: true, city: true } });
  const existingKeys = new Set(existing.map((s) => `${normalizeArabic(s.name)}|${normalizeArabic(s.city)}`));
  let created = 0;
  for (const row of rows) {
    const name = clean(row.name);
    const gov = normalizeGov(clean(row.governorate));
    if (!name || !gov) continue;
    const key = `${normalizeArabic(name)}|${normalizeArabic(gov)}`;
    if (existingKeys.has(key)) continue; // skip duplicates on commit
    const { stages, allStages } = parseStages(clean(row.stages));
    await prisma.school.create({
      data: {
        name,
        type: clean(row.type) || "أخرى",
        applicantType: "institution",
        city: gov,
        district: clean(row.area) || null,
        address: clean(row.address) || null,
        phone: clean(row.phone) || "0000000000",
        phone2: clean(row.phone2) || null,
        whatsapp: clean(row.whatsapp) || null,
        email: clean(row.email) || null,
        website: clean(row.website) || null,
        sourceUrl: clean(row.source_url) || null,
        notes: clean(row.notes) || null,
        stages,
        allStages,
        verified: false,
      },
    });
    existingKeys.add(key);
    created++;
  }
  return { created };
};
