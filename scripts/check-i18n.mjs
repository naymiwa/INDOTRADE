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
