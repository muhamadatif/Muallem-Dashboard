export const CV_MAX_BYTES = 5 * 1024 * 1024;

export const CV_MIME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export const CV_EXTENSIONS = [".pdf", ".doc", ".docx"];

export const CV_ACCEPT = [...CV_EXTENSIONS, ...CV_MIME_TYPES].join(",");

export function isValidCvFile(file: File): boolean {
  if (file.size <= 0 || file.size > CV_MAX_BYTES) return false;
  const lowerName = file.name.toLowerCase();
  const extOk = CV_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const mimeOk = !file.type || CV_MIME_TYPES.includes(file.type);
  return extOk && mimeOk;
}

/** Dashboard and main app store uploads as `cvs/<timestamp-ms>-<filename>`. */
export function cvUploadedAt(cvUrl: string | null | undefined): string | null {
  if (!cvUrl) return null;
  const match = cvUrl.match(/\/(\d{13})-/) ?? cvUrl.match(/^(\d{13})-/);
  if (!match) return null;
  const date = new Date(Number(match[1]));
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}
