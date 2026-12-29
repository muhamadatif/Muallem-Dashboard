export type ImportSkipReason =
  | "already_on_site"
  | "missing_school_internal"
  | "missing_governorate"
  | "invalid_governorate"
  | "missing_phone"
  | "already_imported"
  | "duplicate_in_file"
  | "duplicate_in_db"
  | "school_not_found";
export const IMPORT_SKIP_REASONS: ImportSkipReason[] = [
  "already_on_site",
  "missing_school_internal",
  "missing_governorate",
  "invalid_governorate",
  "missing_phone",
  "already_imported",
  "duplicate_in_file",
  "duplicate_in_db",
  "school_not_found",
];

export const IMPORT_SKIP_LABELS_AR: Record<ImportSkipReason, string> = {
  already_on_site: "موجودة بالفعل على الموقع (already_on_site)",
  missing_school_internal: "اسم المؤسسة الداخلي فارغ",
  missing_governorate: "المحافظة «غير محدد» أو فارغة",
  invalid_governorate: "المحافظة غير مطابقة للقائمة",
  missing_phone: "رقم الهاتف فارغ",
  already_imported: "مستوردة من قبل (نفس الرابط أو البصمة)",
  duplicate_in_file: "مكررة داخل ملف CSV",
  duplicate_in_db: "موجودة بالفعل في قاعدة البيانات (نفس المؤسسة + المادة + المرحلة + الدور)",
  school_not_found: "المؤسسة غير موجودة في جدول المدارس",
};

export const IMPORT_SKIP_LABELS_EN: Record<ImportSkipReason, string> = {
  already_on_site: "Already on site (already_on_site)",
  missing_school_internal: "Empty internal institution name",
  missing_governorate: "Governorate is «غير محدد» or empty",
  invalid_governorate: "Governorate does not match the dropdown",
  missing_phone: "Empty phone number",
  already_imported: "Already imported (same source URL or row hash)",
  duplicate_in_file: "Duplicate within the CSV file",
  duplicate_in_db: "Already in database (same institution + subject + stage + role)",
  school_not_found: "Institution not found in schools table",
};

export type ImportStats = {
  totalRows: number;
  created: number;
  skippedTotal: number;
  withoutPhone: number;
  newSubjects: number;
  byReason: Record<ImportSkipReason, number>;
};

export type ImportPreviewRow = {
  rowNumber: number;
  n: string;
  subject: string;
  subjectRaw: string;
  newSubject: boolean;
  stage: string;
  governorate: string;
  city: string;
  institution: string;
  type: string;
  salary: string;
  posted: string;
};

export type ImportDryRun = {
  stats: ImportStats;
  preview: ImportPreviewRow[];
  skipped?: { rowNumber: number; reason: ImportSkipReason }[];
};

export type ImportCommitResult = ImportDryRun & {
  publicJobsCount: number;
};
