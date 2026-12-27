#!/usr/bin/env node
/**
 * Bulk vacancy import CLI. Shares the exact planner/writer with the dashboard /import page.
 *
 * Usage:
 *   node scripts/import-vacancies.mjs <file.csv>            # dry run only
 *   node scripts/import-vacancies.mjs <file.csv> --commit   # write to database
 */
import { registerHooks } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import dotenv from "dotenv";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
dotenv.config({ path: path.join(root, ".env") });

registerHooks({
  resolve(specifier, context, nextResolve) {
    let base = null;
    if (specifier.startsWith("@/")) {
      base = path.join(root, "src", specifier.slice(2));
    } else if (specifier.startsWith(".") && context.parentURL?.startsWith("file:")) {
      const parentDir = path.dirname(fileURLToPath(context.parentURL));
      base = path.resolve(parentDir, specifier);
    }
    if (base) {
      for (const candidate of [base + ".ts", path.join(base, "index.ts"), base + ".tsx", base]) {
        if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
          return { url: pathToFileURL(candidate).href, shortCircuit: true };
        }
      }
    }
    return nextResolve(specifier, context);
  },
});

const { dryRunBulkImport, commitBulkImport, IMPORT_SKIP_LABELS_AR } = await import(
  pathToFileURL(path.join(root, "src/features/import/server/bulk-import.ts")).href
);

const args = process.argv.slice(2);
const commit = args.includes("--commit");
const csvPath = args.find((arg) => !arg.startsWith("--"));

if (!csvPath) {
  console.error("Usage: node scripts/import-vacancies.mjs <file.csv> [--commit]");
  process.exit(1);
}

const fullPath = path.resolve(process.cwd(), csvPath);
if (!fs.existsSync(fullPath)) {
  console.error(`File not found: ${fullPath}`);
  process.exit(1);
}

const csvText = fs.readFileSync(fullPath, "utf8");
const result = commit ? await commitBulkImport(csvText) : await dryRunBulkImport(csvText);

console.log(commit ? "=== COMMIT ===" : "=== DRY RUN ===");
console.log(`Rows: ${result.stats.totalRows}`);
console.log(`Would create / Created: ${result.stats.created}`);
console.log(`Skipped rows: ${result.stats.skippedTotal}`);
console.log(`Rows without phone: ${result.stats.withoutPhone}`);
console.log(`New subjects: ${result.stats.newSubjects}`);
for (const [reason, count] of Object.entries(result.stats.byReason)) {
  if (count > 0) console.log(`  ${IMPORT_SKIP_LABELS_AR[reason]}: ${count}`);
}
if ("publicJobsCount" in result) console.log(`Public /jobs now: ${result.publicJobsCount}`);
console.log("\nFirst 20 planned rows:");
for (const row of result.preview) {
  console.log(
    `  #${row.n} | ${row.subject}${row.newSubject ? " [مادة جديدة]" : ""} | ${row.stage} | ${row.governorate} | ${row.city} | ${row.type} | ${row.institution} | ${row.salary} | ${row.posted}`,
  );
}
