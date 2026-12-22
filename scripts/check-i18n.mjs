// Fails when en.json and id.json do not contain exactly the same keys.
import { readFileSync } from "node:fs";

const load = (l) => JSON.parse(readFileSync(new URL(`../src/messages/${l}.json`, import.meta.url)));
const keys = (obj, prefix = "") =>
  Object.entries(obj).flatMap(([k, v]) => (typeof v === "object" ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`]));

const en = new Set(keys(load("en")));
const id = new Set(keys(load("id")));
const missingInId = [...en].filter((k) => !id.has(k));
const missingInEn = [...id].filter((k) => !en.has(k));

if (missingInId.length || missingInEn.length) {
  console.error("Missing in id.json:", missingInId);
  console.error("Missing in en.json:", missingInEn);
  process.exit(1);
}
console.log(`✓ i18n: ${en.size} keys in both languages`);

// Client components only receive the namespaces listed in src/i18n/client-messages.ts.
// Find every namespace reachable from a "use client" file and make sure it is listed.
import { readdirSync, statSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? walk(p) : /\.(tsx?|ts)$/.test(f) ? [p] : [];
});
const files = walk(join(root, "src"));
const src = new Map(files.map((f) => [f, readFileSync(f, "utf8")]));
const resolveImport = (from, spec) => {
  const base = spec.startsWith("@/") ? join(root, "src", spec.slice(2)) : spec.startsWith(".") ? resolve(dirname(from), spec) : null;
  if (!base) return null;
  return [base + ".tsx", base + ".ts", join(base, "index.tsx"), join(base, "index.ts")].find((c) => src.has(c)) ?? null;
};
const seen = new Set();
const stack = files.filter((f) => /^\s*["']use client["']/.test(src.get(f)));
const needed = new Set();
while (stack.length) {
  const f = stack.pop();
  if (seen.has(f)) continue;
  seen.add(f);
  const code = src.get(f);
  for (const m of code.matchAll(/use(?:Translations|Label)\(\s*"([A-Za-z]+)"/g)) needed.add(m[1]);
  for (const m of code.matchAll(/from\s+["']([^"']+)["']/g)) {
    const t = resolveImport(f, m[1]);
    if (t) stack.push(t);
  }
}
const listed = readFileSync(join(root, "src/i18n/client-messages.ts"), "utf8");
const missing = [...needed].filter((ns) => !new RegExp(`"${ns}"`).test(listed));
if (missing.length) {
  console.error("Add to CLIENT_NAMESPACES in src/i18n/client-messages.ts:", missing);
  process.exit(1);
}
console.log(`✓ i18n: ${needed.size} client namespaces covered`);
