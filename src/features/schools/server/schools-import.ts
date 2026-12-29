import { prisma } from "@/lib/prisma";
import { normalizeArabic } from "@/features/import/server/bulk-import";
import { governoratesAr, governoratesEn } from "@/lib/governorates";

export type SchoolImportDryRun = {
  stats: { totalRows: number; newCount: number; duplicateCount: number; invalidCount: number; missingPhoneCount: number; missingStageCount: number; warningCount: number };
  preview: { rowNumber: number; name: string; governorate: string; status: "new" | "duplicate" | "invalid"; error?: string; warning?: string }[];
};

const clean = (v?: string) => (v ?? "").replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim();

const normalizePhone = (raw: string): string | null => {
  const v = raw.trim();
  if (!v || v === "-") return null;
  let digits = v.replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("20") && digits.length >= 11) digits = "0" + digits.slice(2);
  if (/^01[0125]\d{8}$/.test(digits)) return digits;
  if (/^0[2-9]\d{8}$/.test(digits)) return digits;
  return null;
};

const normalizeGov = (raw: string): string | null => {
  const n = normalizeArabic(raw);
  if (!n) return null;
  const idxAr = governoratesAr.findIndex((g) => normalizeArabic(g) === n);
  if (idxAr >= 0) return governoratesAr[idxAr];
  const idxEn = governoratesEn.findIndex((g) => normalizeArabic(g) === n);
  if (idxEn >= 0) return governoratesAr[idxEn];
  return null;
};

const STAGE_ALIASES: Record<string, string> = {
  nursery: "nursery",
  "حضانة": "nursery",
  "رياض أطفال": "nursery",
  "رياض الأطفال": "nursery",
  kg: "nursery",
  "k.g.": "nursery",
  kindergarten: "nursery",
  preschool: "nursery",
  eyfs: "nursery",
  primary: "primary",
  "ابتدائي": "primary",
  prep: "prep",
  preparatory: "prep",
  "إعدادي": "prep",
  secondary: "secondary",
  "ثانوي": "secondary",
  college: "college",
  "كلية": "college",
  all: "all",
  "all stages": "all",
  "جميع": "all",
  "جميع المراحل": "all",
  "كل": "all",
  "كل المراحل": "all",
  "غير محدد": "unspecified",
  "المرحلة غير محددة": "unspecified",
  "not specified": "unspecified",
  unspecified: "unspecified",
};

const mapStage = (token: string): string | null => {
  const t = token.trim().toLowerCase().replace(/\s+/g, " ");
  return STAGE_ALIASES[t] ?? null;
};

const parseStages = (raw: string): { stages: string[]; allStages: boolean; invalid: string[] } => {
  const topTokens = raw.split(/[;،,]/).map((x) => x.trim()).filter(Boolean);
  const stages = new Set<string>();
  let allStages = false;
  const invalid: string[] = [];
  for (const tok of topTokens) {
    const direct = mapStage(tok);
    if (direct) {
      if (direct === "all") allStages = true;
      else stages.add(direct);
      continue;
    }
    const subTokens = tok.split(/[\s\-–—]+/).map((x) => x.trim()).filter(Boolean);
    if (subTokens.length <= 1) {
      invalid.push(tok);
      continue;
    }
    let allValid = true;
    for (const sub of subTokens) {
      const k = mapStage(sub);
      if (!k) { allValid = false; invalid.push(sub); }
      else if (k === "all") allStages = true;
      else stages.add(k);
    }
    if (!allValid) {
      // keep invalid tokens already pushed
    }
  }
  return { stages: [...stages], allStages, invalid };
};

export const dryRunSchoolImport = async (csvText: string): Promise<SchoolImportDryRun> => {
  const { parseCsv } = await import("@/features/import/server/bulk-import");
  const rows = parseCsv(csvText);
  const existing = await prisma.school.findMany({ select: { id: true, name: true, city: true } });
  const existingKeys = new Set(existing.map((s) => `${normalizeArabic(s.name)}|${normalizeArabic(s.city)}`));
  const preview: SchoolImportDryRun["preview"] = [];
  let newCount = 0, duplicateCount = 0, invalidCount = 0, missingPhoneCount = 0, missingStageCount = 0, warningCount = 0;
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
    const { invalid: invalidStages, stages, allStages } = parseStages(clean(row.stages));
    if (invalidStages.length > 0) {
      invalidCount++;
      preview.push({ rowNumber, name, governorate: gov, status: "invalid", error: `stages: ${invalidStages.join(", ")}` });
      continue;
    }
    const phoneRaw = clean(row.phone);
    const phoneMissing = !normalizePhone(phoneRaw);
    if (phoneMissing) missingPhoneCount++;
    let warning: string | undefined;
    if (phoneMissing && phoneRaw) {
      warning = `phone: ${phoneRaw} (implausible, stored as null)`;
      warningCount++;
    } else if (phoneMissing) {
      warning = `phone: empty (stored as null)`;
      warningCount++;
    }
    if (stages.length === 0 && !allStages && !clean(row.stages)) missingStageCount++;
    const key = `${normalizeArabic(name)}|${normalizeArabic(gov)}`;
    const isDup = existingKeys.has(key);
    if (isDup) duplicateCount++;
    else newCount++;
    preview.push({ rowNumber, name, governorate: gov, status: isDup ? "duplicate" : "new", warning });
  }
  return {
    stats: { totalRows: rows.length, newCount, duplicateCount, invalidCount, missingPhoneCount, missingStageCount, warningCount },
    preview: preview.slice(0, 50),
  };
};

export const commitSchoolImport = async (csvText: string): Promise<{ created: number; missingPhoneCount: number; missingStageCount: number }> => {
  const { parseCsv } = await import("@/features/import/server/bulk-import");
  const rows = parseCsv(csvText);
  const existing = await prisma.school.findMany({ select: { name: true, city: true } });
  const existingKeys = new Set(existing.map((s) => `${normalizeArabic(s.name)}|${normalizeArabic(s.city)}`));
  let created = 0, missingPhoneCount = 0, missingStageCount = 0;
  for (const row of rows) {
    const name = clean(row.name);
    const gov = normalizeGov(clean(row.governorate));
    if (!name || !gov) continue;
    const parsedStages = parseStages(clean(row.stages));
    if (parsedStages.invalid.length > 0) continue;
    const key = `${normalizeArabic(name)}|${normalizeArabic(gov)}`;
    if (existingKeys.has(key)) continue; // skip duplicates on commit
    const phone = normalizePhone(clean(row.phone));
    if (!phone) missingPhoneCount++;
    if (parsedStages.stages.length === 0 && !parsedStages.allStages && !clean(row.stages)) missingStageCount++;
    const { stages, allStages } = parsedStages;
    await prisma.school.create({
      data: {
        name,
        type: clean(row.type) || "أخرى",
        applicantType: "institution",
        city: gov,
        district: clean(row.area) || null,
        address: clean(row.address) || null,
        phone,
        phone2: clean(row.phone2) ? normalizePhone(clean(row.phone2)) : null,
        whatsapp: clean(row.whatsapp) ? normalizePhone(clean(row.whatsapp)) : null,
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
  return { created, missingPhoneCount, missingStageCount };
};
