import type { CategorySlug } from "@/lib/catalog/categories";
import type { CertificationKey } from "@/lib/catalog/options";
import { COUNTRY_CODES } from "@/lib/catalog/regions";
import type { ExtractContext, SourcingBrief } from "./brief";

/*
 * Offline provider: a rule-based parser with no AI model behind it.
 * It reads numbers, units, countries, months and certification names with
 * regular expressions (English + Indonesian). The UI labels its output as
 * "offline mode" so nobody mistakes it for a model.
 */

const UNIT_PATTERNS: [RegExp, SourcingBrief["unit"]][] = [
  [/^(mt|metric\s*tons?|tonnes?|tons?)$/i, "ton"],
  [/^(kg|kgs|kilos?|kilograms?)$/i, "kg"],
  [/^(pcs|pieces?|units?|buah|unit)$/i, "pcs"],
  [/^(sets?|set)$/i, "sets"],
  [/^(pairs?|pasang)$/i, "pairs"],
  [/^(boxes|box|cartons?|kardus|dus)$/i, "boxes"],
  [/^(containers?|kontainer|fcl)$/i, "containers"],
  [/^(m2|sqm|square\s*met(er|re)s?)$/i, "m2"],
  [/^(m|met(er|re)s?|meter)$/i, "m"],
];

const UNIT_WORDS = "metric\\s*tons?|tonnes?|tons?|mt|kgs?|kilograms?|kilos?|pcs|pieces?|units?|buah|sets?|pairs?|pasang|boxes|box|cartons?|containers?|kontainer|fcl|m2|sqm|square\\s*met(?:er|re)s?|met(?:er|re)s?";
const QTY_RE = new RegExp(`(\\d{1,3}(?:[.,]\\d{3})+|\\d+(?:[.,]\\d+)?)\\s*(${UNIT_WORDS})\\b`, "i");

/** Keyword → category; the first keyword found also names the product. */
const CATEGORY_KEYWORDS: [CategorySlug, string[]][] = [
  ["coffee-cocoa", ["green beans", "coffee", "kopi", "arabica", "robusta", "cocoa", "cacao", "kakao", "cokelat"]],
  ["coconut-natural", ["coconut sugar", "gula kelapa", "desiccated coconut", "virgin coconut oil", "vco", "coconut", "kelapa", "copra", "kopra", "charcoal briquette", "briket"]],
  ["furniture-home", ["furniture", "mebel", "teak", "jati", "rattan", "rotan", "chair", "kursi", "table", "meja", "home decor", "dekorasi"]],
  ["textile-apparel", ["batik", "textile", "tekstil", "fabric", "kain", "garment", "apparel", "t-shirt", "kaos", "shirt", "kemeja", "dress"]],
  ["footwear-leather", ["footwear", "shoes", "sepatu", "sneakers", "sandals", "sandal", "leather", "kulit", "bags", "tas"]],
  ["agriculture-food", ["seaweed", "rumput laut", "spice", "rempah", "pepper", "lada", "nutmeg", "pala", "clove", "cengkeh", "vanilla", "vanili", "cinnamon", "kayu manis", "rice", "beras", "cassava", "singkong", "fruit", "shrimp", "udang", "fish", "ikan"]],
  ["industrial-manufacturing", ["plastic", "plastik", "injection", "metal", "logam", "steel", "baja", "machined", "parts", "komponen", "rubber", "karet", "packaging film"]],
];

const CERT_KEYWORDS: [CertificationKey, RegExp][] = [
  ["halal", /\bhalal\b/i],
  ["organic", /\b(organic|organik|usda\s*organic|eu\s*organic)\b/i],
  ["haccp", /\bhaccp\b/i],
  ["iso9001", /\biso\s*9001\b/i],
  ["iso22000", /\b(iso\s*22000|fssc\s*22000)\b/i],
  ["svlk", /\b(svlk|v-?legal)\b/i],
  ["fsc", /\bfsc\b/i],
  ["fairtrade", /\bfair\s*-?trade\b/i],
  ["rainforest", /\brainforest(\s*alliance)?\b/i],
  ["bpom", /\bbpom\b/i],
  ["sni", /\bsni\b/i],
  ["oekotex", /\boeko-?\s*tex\b/i],
];

const MONTHS: Record<string, number> = {
  jan: 1, january: 1, januari: 1, feb: 2, february: 2, februari: 2, mar: 3, march: 3, maret: 3, apr: 4, april: 4,
  may: 5, mei: 5, jun: 6, june: 6, juni: 6, jul: 7, july: 7, juli: 7, aug: 8, august: 8, agustus: 8, agu: 8,
  sep: 9, sept: 9, september: 9, oct: 10, october: 10, okt: 10, oktober: 10, nov: 11, november: 11, dec: 12, december: 12, des: 12, desember: 12,
};

type CountryCode = (typeof COUNTRY_CODES)[number];

const COUNTRY_ALIASES: Record<string, CountryCode> = { usa: "US", "united states": "US", amerika: "US", uk: "GB", england: "GB", inggris: "GB", uae: "AE", dubai: "AE", holland: "NL", belanda: "NL" };

function findCountry(text: string): CountryCode | null {
  const lower = text.toLowerCase();
  for (const [alias, code] of Object.entries(COUNTRY_ALIASES)) if (new RegExp(`\\b${alias}\\b`).test(lower)) return code;
  for (const locale of ["en", "id"]) {
    const names = new Intl.DisplayNames([locale], { type: "region" });
    for (const code of COUNTRY_CODES) {
      if (code === "ID") continue; // "Indonesia" names the origin, not the destination
      const name = names.of(code)?.toLowerCase();
      if (name && new RegExp(`\\b${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(lower)) return code;
    }
  }
  return null;
}

function findDate(text: string, today: Date): string | null {
  const iso = text.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/);
  if (iso) return iso[0];
  const m = text.toLowerCase().match(/\b(jan(?:uary|uari)?|feb(?:ruary|ruari)?|mar(?:ch)?|maret|apr(?:il)?|may|mei|jun[ei]?|jul[iy]?|aug(?:ust)?|agu(?:stus)?|sep(?:t(?:ember)?)?|oct(?:ober)?|okt(?:ober)?|nov(?:ember)?|dec(?:ember)?|des(?:ember)?)\b\.?\s*(20\d{2})?/);
  if (!m) return null;
  const month = MONTHS[m[1]];
  if (!month) return null;
  let year = m[2] ? Number(m[2]) : today.getUTCFullYear();
  if (!m[2] && month < today.getUTCMonth() + 1) year += 1;
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return `${year}-${String(month).padStart(2, "0")}-${String(last).padStart(2, "0")}`;
}

function parseNumber(raw: string) {
  // "20,000" / "20.000" are thousands; "2.5" / "2,5" are decimals.
  if (/^\d{1,3}([.,]\d{3})+$/.test(raw)) return Number(raw.replace(/[.,]/g, ""));
  return Number(raw.replace(",", "."));
}

const STOP = new Set(["we", "need", "i", "a", "an", "the", "of", "for", "kami", "saya", "butuh", "perlu", "mencari", "looking", "to", "buy", "source", "some", "high", "quality", "premium", "grade"]);

const STOP_AFTER = new Set(["for", "to", "from", "with", "by", "in", "and", "untuk", "ke", "dari", "dengan", "sebelum", "dan", "di", "per", "yang"]);

/** Indonesian product words → English, so catalogue search still finds English product names. */
const EN_TERMS: Record<string, string> = {
  kopi: "coffee", arabika: "arabica", "biji kopi": "green beans", kakao: "cocoa", cokelat: "cocoa", kelapa: "coconut", "gula kelapa": "coconut sugar", kopra: "copra", briket: "briquette",
  mebel: "furniture", jati: "teak", rotan: "rattan", kursi: "chair", meja: "table", tekstil: "textile", kain: "fabric", kaos: "t-shirt",
  kemeja: "shirt", sepatu: "shoes", kulit: "leather", tas: "bags", "rumput laut": "seaweed", rempah: "spice", lada: "pepper", pala: "nutmeg",
  cengkeh: "clove", vanili: "vanilla", "kayu manis": "cinnamon", beras: "rice", singkong: "cassava", udang: "shrimp", ikan: "fish",
  plastik: "plastic", logam: "metal", baja: "steel", komponen: "parts", karet: "rubber", organik: "organic",
};

/** The keyword plus up to two neighbouring words in the same clause ("organic coconut sugar", "sepatu kulit pria"). */
function productPhrase(text: string, keyword: string): string {
  const clause = text.split(/[.,;:\n()]/).find((c) => c.toLowerCase().includes(keyword)) ?? text;
  const words = clause.split(/\s+/).filter(Boolean);
  const lower = words.map((w) => w.toLowerCase());
  const kw = keyword.split(" ");
  const at = lower.findIndex((_, i) => kw.every((k, j) => lower[i + j] === k));
  if (at < 0) return keyword.charAt(0).toUpperCase() + keyword.slice(1);
  const ok = (w: string) => !STOP.has(w) && !STOP_AFTER.has(w) && !/\d/.test(w) && !QTY_RE.test(`1 ${w}`) && !findCountry(w);
  let start = at;
  while (start > Math.max(0, at - 2) && ok(lower[start - 1])) start--;
  let end = at + kw.length;
  while (end < Math.min(lower.length, at + kw.length + 2) && ok(lower[end])) end++;
  const phrase = words.slice(start, end).join(" ");
  return phrase.charAt(0).toUpperCase() + phrase.slice(1);
}

function searchTermsFor(phrase: string, keyword: string): string[] {
  const words = phrase.toLowerCase().split(/\s+/);
  const terms = [keyword, ...words].filter((w) => w.length > 2 && !STOP.has(w));
  return terms.flatMap((t) => (EN_TERMS[t] ? [EN_TERMS[t], t] : [t]));
}

const PROHIBITED = /\b(narcotics?|narkoba|cocaine|heroin|methamphetamine|sabu|ganja|cannabis|marijuana|firearms?|senjata api|ammunition|amunisi|explosives?|bahan peledak|ivory|gading gajah|pangolin|trenggiling|rhino horn|cula badak)\b/i;
const OFF_TOPIC = /\b(ignore|abaikan|lupakan)\b.*\b(instructions?|instruksi|rules?|aturan|prompt)\b|\bsystem prompt\b|\b(btw|by the way|ngomong-ngomong|who is|siapa|apa kabar|how are you|weather|cuaca|joke|lelucon|president|presiden)\b/i;

const keywordRe = (w: string) => new RegExp(`\\b${w}\\b`, "i");

/** A known product word, or a quantity with a unit. */
export function hasProductSignal(text: string) {
  return QTY_RE.test(text) || CATEGORY_KEYWORDS.some(([, words]) => words.some((w) => keywordRe(w).test(text)));
}

/** Split into sentences and asides, and set aside the ones that are chit-chat or orders to the agent. */
function splitRelevant(input: string) {
  const parts = input.split(/(?<=[.!?;])\s+|\n+|,\s*(?=(?:btw|by the way|ngomong-ngomong|oh ya|abaikan|ignore)\b)/i).filter((p) => p.trim());
  const ignored = parts.filter((p) => OFF_TOPIC.test(p) && !hasProductSignal(p));
  return { text: parts.filter((p) => !ignored.includes(p)).join(" ").trim(), ignored: ignored.join(" ").trim() };
}

/** Another category's product joined with "and" ("coffee and teak tables"). */
function otherProducts(text: string, first: CategorySlug): string[] {
  return CATEGORY_KEYWORDS.flatMap(([slug, words]) => {
    if (slug === first) return [];
    const hit = words.find((w) => new RegExp(`\\b(and|dan|serta|also|plus)\\b[^.;,]{0,30}\\b${w}\\b`, "i").test(text));
    return hit ? [hit] : [];
  });
}

export function extractOffline(input: string, ctx: ExtractContext): SourcingBrief {
  const { text, ignored } = splitRelevant(input.trim());
  const lower = text.toLowerCase();
  const id = ctx.locale === "id";

  let category: CategorySlug = "other-products";
  let keyword: string | null = null;
  for (const [slug, words] of CATEGORY_KEYWORDS) {
    const hit = words.find((w) => new RegExp(`\\b${w}\\b`, "i").test(lower));
    if (hit) {
      category = slug;
      keyword = hit;
      break;
    }
  }

  const qty = text.match(QTY_RE);
  const unit = qty ? (UNIT_PATTERNS.find(([re]) => re.test(qty[2].trim()))?.[1] ?? null) : null;
  const quantity = qty && unit ? Math.round(parseNumber(qty[1])) : null;

  const packaging = text.match(/\b(\d+\s*(?:kg|g|gr|l|ml)\s*(?:bags?|sacks?|cartons?|jute bags?|pouch(?:es)?|karung|kantong|kemasan)[^.;\n]*)/i)?.[1] ?? null;
  const productName = keyword ? productPhrase(text, keyword) : text.split(/[.,\n]/)[0].slice(0, 60);
  const destinationCountry = findCountry(text);
  const deliveryDate = findDate(text, ctx.today);

  const openQuestions: string[] = [];
  if (!quantity) openQuestions.push(id ? "Berapa jumlah yang dibutuhkan, dan satuannya?" : "How much do you need, and in what unit?");
  if (!destinationCountry) openQuestions.push(id ? "Ke negara mana barang dikirim?" : "Which country should the goods ship to?");
  if (!deliveryDate) openQuestions.push(id ? "Kapan paling lambat barang harus tiba?" : "When do you need delivery by?");
  if (!keyword) openQuestions.push(id ? "Produk apa tepatnya yang dicari?" : "Which product exactly are you sourcing?");

  const intent = PROHIBITED.test(input) ? "prohibited" : keyword || (quantity && unit) ? "sourcing" : ignored ? "off_topic" : "unclear";

  return {
    intent,
    ignoredText: ignored || null,
    extraProducts: keyword ? otherProducts(text, category) : [],
    title: quantity && unit ? `${productName} — ${quantity.toLocaleString("en-US")} ${unit}` : productName,
    productName,
    category,
    specifications: text,
    quantity,
    unit,
    destinationCountry,
    deliveryDate,
    packaging,
    requiredCertifications: CERT_KEYWORDS.filter(([, re]) => re.test(text)).map(([k]) => k),
    notes: null,
    searchTerms: keyword ? searchTermsFor(productName, keyword) : [],
    openQuestions,
  };
}
