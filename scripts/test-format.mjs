import { registerHooks } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const root = process.cwd();
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const base = path.join(root, "src", specifier.slice(2));
      for (const f of [base + ".ts", base + ".tsx", path.join(base, "index.ts")]) {
        if (fs.existsSync(f)) return { url: pathToFileURL(f).href, shortCircuit: true };
      }
    }
    if (specifier.startsWith(".") && context.parentURL?.startsWith("file:")) {
      const base = path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier);
      for (const f of [base + ".ts", base + ".tsx", base]) {
        if (fs.existsSync(f) && fs.statSync(f).isFile()) return { url: pathToFileURL(f).href, shortCircuit: true };
      }
    }
    return nextResolve(specifier, context);
  },
});
const { formatDate } = await import(pathToFileURL(path.join(root, "src/lib/format.ts")).href);
console.log(JSON.stringify(formatDate("2026-12-27T01:52:52.525Z", "ar")));
console.log(JSON.stringify(formatDate("2026-12-27T01:52:52.525Z", "en")));