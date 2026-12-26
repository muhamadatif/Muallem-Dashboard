import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { citiesByGovernorate, governoratesAr, governoratesEn } from "@/lib/governorates";
import { decodeStages, encodeStages, formatStages, REQUEST_STAGES } from "@/lib/stages";
import { decodeSubjects, encodeSubjects, normalizeText, subjectLabel, SUBJECTS } from "@/lib/subjects";
import {
  IMPORT_SKIP_LABELS_AR,
  IMPORT_SKIP_LABELS_EN,
  type ImportCommitResult,
  type ImportDryRun,
  type ImportPreviewRow,
  type ImportSkipReason,
  type ImportStats,
} from "../labels";

export { IMPORT_SKIP_LABELS_AR, IMPORT_SKIP_LABELS_EN };
export type { ImportCommitResult, ImportDryRun, ImportPreviewRow, ImportSkipReason, ImportStats };

export const BULK_IMPORT_COLUMNS = [
  "n", "role", "subject_ar", "stage_ar", "governorate_ar", "city_area", "salary",
  "posted", "source", "source_url", "school_internal", "status", "phone", "phone_source",
] as const;

type PreparedEntry = {
  rowNumber: number;
  naturalKey: string;
  sourceUrl: string | null;
  existingSchoolId: string | null;
  institutionName: string;
  governorate: string;
  city: string;
  phone: string;
  vacancy: {
    subject: string;
    educationStage: string;
    location: string;
    description: string;
    salaryMin: number | null;
    salaryMax: number | null;
    status: "Open";
    createdAt: Date;
  };
  preview: ImportPreviewRow;
};

/** Strip tashkeel/tatweel and unify Arabic letter forms before comparison. */
export const normalizeArabic = (value: string): string =>
  value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[\s\-_]+/g, " ")
    .trim();

const clean = (value?: string): string => (value ?? "").replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim();

/** RFC-4180 CSV parser supporting quoted commas, escaped quotes, CRLF/LF and UTF-8 BOM. */
export const parseCsv = (text: string): Record<string, string>[] => {
  const input = text.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let field = "";
  let row: string[] = [];
  let inQuotes = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (inQuotes) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          field += '"';
          i++;
        } else inQuotes = false;
      } else field += ch;
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && input[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  const nonEmpty = rows.filter((r) => r.some((cell) => cell.trim() !== ""));
  if (nonEmpty.length === 0) return [];
  const headers = nonEmpty[0].map((h) => h.trim().replace(/^\uFEFF/, ""));
  return nonEmpty.slice(1).map((cells) =>
    Object.fromEntries(headers.map((header, index) => [header, clean(cells[index])])),
  );
};

const REQUIRED_HEADERS = ["school_internal", "subject_ar", "stage_ar", "governorate_ar"];

const assertHeaders = (rows: Record<string, string>[]) => {
  if (rows.length === 0) throw new Error("ملف CSV فارغ / Empty CSV file");
  const headers = Object.keys(rows[0]);
  const missing = REQUIRED_HEADERS.filter((h) => !headers.includes(h));
  if (missing.length) throw new Error(`أعمدة ناقصة في CSV: ${missing.join(", ")} / Missing columns`);
};

const SUBJECT_ALIASES = new Map<string, string>();
for (const s of SUBJECTS) {
  for (const label of [s.ar, s.en, ...(s.aliases ?? [])]) {
    SUBJECT_ALIASES.set(normalizeArabic(label), s.key);
  }
}

const STAGE_ALIASES = new Map<string, string>();
for (const s of REQUEST_STAGES) {
  STAGE_ALIASES.set(normalizeArabic(s.ar), s.key);
  STAGE_ALIASES.set(normalizeArabic(s.en), s.key);
}
for (const [label, key] of [
  ["جميع المراحل", "all"],
  ["كل المراحل", "all"],
  ["all stages", "all"],
  ["المرحلة غير محددة", "unspecified"],
  ["غير محدد", "unspecified"],
  ["not specified", "unspecified"],
  ["حضانة", "nursery"],
  ["kg", "nursery"],
  ["eyfs", "nursery"],
  ["ابتدائي", "primary"],
  ["إعدادي", "prep"],
  ["ثانوي", "secondary"],
  ["كلية", "college"],
] as const) {
  STAGE_ALIASES.set(normalizeArabic(label), key);
}

const normalizeGovernorate = (raw: string): string | null => {
  const norm = normalizeArabic(raw);
  if (!norm) return null;
  const arIndex = governoratesAr.findIndex((g) => normalizeArabic(g) === norm);
  if (arIndex >= 0) return governoratesAr[arIndex];
  const enIndex = governoratesEn.findIndex((g) => normalizeArabic(g) === norm);
  if (enIndex >= 0) return governoratesAr[enIndex];
  return null;
};

const normalizeCity = (governorate: string, raw: string): { city: string; area: string; address: string } => {
  const area = clean(raw);
  const norm = normalizeArabic(area);
  const match = (citiesByGovernorate[governorate] ?? []).find(
    (c) => normalizeArabic(c.ar) === norm || normalizeArabic(c.en) === norm,
  );
  if (match) return { city: match.ar, area: match.ar, address: `${governorate}، ${match.ar}` };
  return { city: "أخرى", area: area || "أخرى", address: area || `${governorate}، أخرى` };
};

const mapSubject = (raw: string, role: string): { encoded: string; labelAr: string; signature: string } => {
  const subjectRaw = clean(raw) || clean(role);
  const key = SUBJECT_ALIASES.get(normalizeArabic(subjectRaw));
  if (key && key !== "other") {
    return {
      encoded: encodeSubjects([key]),
      labelAr: subjectLabel(key, "ar"),
      signature: key,
    };
  }
  const custom = (subjectRaw || "أخرى").replace(/[|]/g, " ").slice(0, 60);
  return {
    encoded: encodeSubjects(["other"], custom),
    labelAr: custom,
    signature: `custom:${normalizeArabic(custom)}`,
  };
};

const mapStages = (raw: string): { encoded: string; labelAr: string; signature: string } => {
  if (normalizeArabic(raw) === "غير محدد" || !clean(raw)) {
    return {
      encoded: encodeStages(["unspecified"]),
      labelAr: formatStages(encodeStages(["unspecified"]), "ar"),
      signature: "unspecified",
    };
  }
  const keys = raw
    .split(/[,،/]+/)
    .map((part) => STAGE_ALIASES.get(normalizeArabic(part)))
    .filter((key): key is string => Boolean(key));
  const encoded = encodeStages(keys.length ? keys : ["unspecified"]);
  return {
    encoded,
    labelAr: formatStages(encoded, "ar"),
    signature: decodeStages(encoded).sort().join(","),
  };
};

const parseSalary = (raw: string): number | null => {
  const value = clean(raw).replace(/[,،\s]+/g, "");
  if (!/^\d+$/.test(value)) return null;
  const amount = Number(value);
  return Number.isSafeInteger(amount) && amount > 0 ? amount : null;
};

const parsePosted = (raw: string): Date => {
  const value = clean(raw);
  const iso = value.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (iso) {
    const date = new Date(Date.UTC(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]), 12));
    if (!Number.isNaN(date.getTime())) return date;
  }
  const dmy = value.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (dmy) {
    const date = new Date(Date.UTC(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1]), 12));
    if (!Number.isNaN(date.getTime())) return date;
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
};

const makeNaturalKey = (row: Record<string, string>, normInstitution: string, subjectSignature: string, stageSignature: string): string => {
  const sourceUrl = clean(row.source_url);
  const posted = normalizeArabic(clean(row.posted));
  const basis = sourceUrl
    ? `url:${normalizeText(sourceUrl)}|${normInstitution}|${subjectSignature}|${stageSignature}`
    : `hash:${normInstitution}|${subjectSignature}|${stageSignature}|${posted}`;
  return createHash("sha256").update(basis).digest("hex");
};

const vacancySignature = (subject: string, educationStage: string): string => {
  const subjectSig = decodeSubjects(subject)
    .map((key) => (key.startsWith("custom:") ? `custom:${normalizeArabic(key.slice("custom:".length))}` : key))
    .sort()
    .join(",");
  const stageSig = decodeStages(educationStage).sort().join(",");
  return `${subjectSig}::${stageSig}`;
};

const emptyReasons = (): Record<ImportSkipReason, number> => ({
  already_on_site: 0,
  missing_school_internal: 0,
  missing_governorate: 0,
  invalid_governorate: 0,
  missing_phone: 0,
  already_imported: 0,
  duplicate_in_file: 0,
  duplicate_in_db: 0,
});

/**
 * Shared planner used by both the CLI and the dashboard `/import` page.
 * Dry run returns stats + preview; commit replans and writes the exact same entries.
 */
export const prepareBulkImport = async (csvText: string): Promise<{
  stats: ImportStats;
  preview: ImportPreviewRow[];
  entries: PreparedEntry[];
}> => {
  const rows = parseCsv(csvText);
  assertHeaders(rows);

  const [schools, vacancies, imports] = await Promise.all([
    prisma.school.findMany({ select: { id: true, name: true } }),
    prisma.vacancy.findMany({ select: { schoolId: true, subject: true, educationStage: true } }),
    prisma.bulkImportRecord.findMany({ select: { naturalKey: true } }),
  ]);

  const schoolIdsByNormName = new Map<string, Set<string>>();
  for (const school of schools) {
    const key = normalizeArabic(school.name);
    if (!schoolIdsByNormName.has(key)) schoolIdsByNormName.set(key, new Set());
    schoolIdsByNormName.get(key)!.add(school.id);
  }

  const existingSignaturesBySchool = new Map<string, Set<string>>();
  for (const vacancy of vacancies) {
    if (!existingSignaturesBySchool.has(vacancy.schoolId)) existingSignaturesBySchool.set(vacancy.schoolId, new Set());
    existingSignaturesBySchool.get(vacancy.schoolId)!.add(vacancySignature(vacancy.subject, vacancy.educationStage));
  }

  const importedKeys = new Set(imports.map((r) => r.naturalKey));
  const seenNaturalKeys = new Set<string>();
  const seenInFileKeys = new Set<string>();
  const byReason = emptyReasons();
  const preview: ImportPreviewRow[] = [];
  const entries: PreparedEntry[] = [];
  let skippedTotal = 0;

  for (let index = 0; index < rows.length; index++) {
    const row = rows[index];
    const rowNumber = index + 2; // header is row 1
    const reasons: ImportSkipReason[] = [];

    if (normalizeArabic(row.status) === "already on site") reasons.push("already_on_site");

    const institutionName = clean(row.school_internal);
    const normInstitution = normalizeArabic(institutionName);
    if (!normInstitution) reasons.push("missing_school_internal");

    const governorateRaw = clean(row.governorate_ar);
    const governorate = normalizeGovernorate(governorateRaw);
    if (!governorateRaw || normalizeArabic(governorateRaw) === "غير محدد") reasons.push("missing_governorate");
    else if (!governorate) reasons.push("invalid_governorate");

    const phone = clean(row.phone);
    if (!phone) reasons.push("missing_phone");

    if (reasons.length > 0 || !governorate) {
      for (const reason of reasons) byReason[reason]++;
      skippedTotal++;
      continue;
    }

    const subject = mapSubject(row.subject_ar, row.role);
    const stage = mapStages(row.stage_ar);
    const naturalKey = makeNaturalKey(row, normInstitution, subject.signature, stage.signature);

    if (importedKeys.has(naturalKey) || seenNaturalKeys.has(naturalKey)) {
      byReason.already_imported++;
      skippedTotal++;
      continue;
    }
    seenNaturalKeys.add(naturalKey);

    const inFileKey = `${normInstitution}\u0000${normalizeArabic(clean(row.subject_ar))}\u0000${normalizeArabic(clean(row.stage_ar))}`;
    if (seenInFileKeys.has(inFileKey)) {
      byReason.duplicate_in_file++;
      skippedTotal++;
      continue;
    }
    seenInFileKeys.add(inFileKey);

    const signature = vacancySignature(subject.encoded, stage.encoded);
    const schoolIds = schoolIdsByNormName.get(normInstitution) ?? [];
    const duplicateInDb = [...schoolIds].some((id) => existingSignaturesBySchool.get(id)?.has(signature));
    if (duplicateInDb) {
      byReason.duplicate_in_db++;
      skippedTotal++;
      continue;
    }

    const { city, area, address } = normalizeCity(governorate, row.city_area);
    const sensitive = [normInstitution, normalizeArabic(clean(row.source)), normalizeArabic(clean(row.source_url))].filter(
      (token) => token.length >= 3,
    );
    const isSensitive = (value: string) => sensitive.some((token) => normalizeArabic(value).includes(token));

    const roleRaw = clean(row.role);
    const role = /[\u0600-\u06FF]/.test(roleRaw) && !isSensitive(roleRaw) ? roleRaw : "";
    const subjectText = isSensitive(subject.labelAr) ? "أخرى" : subject.labelAr;
    const stageText = isSensitive(stage.labelAr) ? "غير محدد" : stage.labelAr;
    const areaText = isSensitive(area) ? "أخرى" : area;
    const salary = parseSalary(row.salary);
    const postedAt = parsePosted(row.posted);
    const sourceUrl = clean(row.source_url) || null;

    const teacherNoun = role || `مدرّس ${subjectText}`;
    const stagePhrase = stageText !== "غير محدد" ? ` للمرحلة ${stageText}` : "";
    const description = `مطلوب ${teacherNoun} لتدريس ${subjectText}${stagePhrase} في ${areaText}، ${governorate}.`;

    const item: PreparedEntry = {
      rowNumber,
      naturalKey,
      sourceUrl,
      existingSchoolId: schoolIds.values().next().value ?? null,
      institutionName,
      governorate,
      city,
      phone,
      vacancy: {
        subject: subject.encoded,
        educationStage: stage.encoded,
        location: isSensitive(address) ? `${governorate}، أخرى` : address,
        description,
        salaryMin: salary,
        salaryMax: salary,
        status: "Open",
        createdAt: postedAt,
      },
      preview: {
        rowNumber,
        subject: subjectText,
        stage: stageText,
        governorate,
        city,
        institution: institutionName,
        salary: salary !== null ? String(salary) : "قابل للتفاوض",
        posted: postedAt.toISOString().slice(0, 10),
      },
    };

    entries.push(item);
    if (preview.length < 20) preview.push(item.preview);
  }

  return {
    stats: { totalRows: rows.length, created: entries.length, skippedTotal, byReason },
    preview,
    entries,
  };
};

export const dryRunBulkImport = async (csvText: string): Promise<ImportDryRun> => {
  const { stats, preview } = await prepareBulkImport(csvText);
  return { stats, preview };
};

/** Writes the prepared entries using the same institution reuse rules, then returns live public job count. */
export const commitBulkImport = async (csvText: string): Promise<ImportCommitResult> => {
  const { stats, preview, entries } = await prepareBulkImport(csvText);
  const createdSchoolIds = new Map<string, string>();

  for (const entry of entries) {
    const normInstitution = normalizeArabic(entry.institutionName);
    let schoolId = entry.existingSchoolId ?? createdSchoolIds.get(normInstitution) ?? null;

    if (!schoolId) {
      const school = await prisma.school.create({
        data: {
          name: entry.institutionName,
          type: "Other",
          applicantType: "institution",
          city: entry.governorate,
          district: entry.city,
          phone: entry.phone,
          verified: false,
        },
        select: { id: true },
      });
      schoolId = school.id;
      createdSchoolIds.set(normInstitution, schoolId);
    }

    const vacancy = await prisma.vacancy.create({
      data: { ...entry.vacancy, schoolId },
      select: { id: true },
    });

    await prisma.bulkImportRecord.create({
      data: { naturalKey: entry.naturalKey, sourceUrl: entry.sourceUrl, vacancyId: vacancy.id },
    });
  }

  const publicJobsCount = await prisma.vacancy.count({ where: { status: "Open" } });
  return { stats, preview, publicJobsCount };
};
