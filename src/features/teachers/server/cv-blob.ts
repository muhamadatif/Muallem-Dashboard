import { del, put } from "@vercel/blob";
import { cvUploadedAt, isValidCvFile } from "../lib/cv";

export async function storeCvBlob(file: File, previousUrl?: string | null) {
  if (!isValidCvFile(file)) return null;
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-120) || "cv";
  const pathname = `cvs/${Date.now()}-${safeName}`;
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  const blob = await put(pathname, file, { access: "private", addRandomSuffix: false, token });
  if (previousUrl && previousUrl !== blob.pathname) {
    try {
      await del(previousUrl, { token });
    } catch (err) {
      console.error("old cv blob delete failed", err);
    }
  }
  return { cvUrl: blob.pathname, uploadedAt: cvUploadedAt(blob.pathname) };
}
