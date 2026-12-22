/*
 * Input guard for the Sourcing Agent. Runs in code before any model call, so
 * obvious noise costs no tokens:
 *
 *   raw text ──▶ sanitizeRequest (cut code and links) ──▶ isGibberish ──▶ model or offline parser
 *
 * It only rejects what is clearly not a request. Anything doubtful goes on to
 * the model, which judges intent.
 */

export type RemovedKind = "code" | "link";

const CODE_PATTERNS: RegExp[] = [
  /```[\s\S]*?(```|$)/g,
  /<(script|style|iframe)\b[\s\S]*?(<\/\1\s*>|$)/gi,
  // Tags only: "<12% moisture" has no letter right after "<" and stays.
  /<\/?[a-z][^<>]*>/gi,
  /\b(drop\s+(table|database)|truncate\s+table)\b[^\n;]*;?/gi,
  /\b(union\s+(all\s+)?select|insert\s+into\s+\w+\s*(\(|values)|delete\s+from\s+\w+\s*(where\b|;)|update\s+\w+\s+set\s+\w+\s*=)[^\n;]*;?/gi,
  // SELECT needs "*" or a column list, so "select coffee beans from Gayo" stays.
  /\bselect\s+(\*|\w+(\s*,\s*\w+)+)\s+from\b[^\n;]*;?/gi,
  /['"]\s*(or|and)\s+['"]?\d+['"]?\s*=\s*['"]?\d+[^\n;]*;?(--)?/gi,
  /\b(console\.\w+|eval|require|alert|fetch)\s*\([^)\n]*\)\s*;?/g,
  /\bfunction\s+\w*\s*\([^)\n]*\)\s*\{[^}]*(\}|$)/g,
  /(\([^()\n]*\)|\b\w+)\s*=>\s*\{[^}]*(\}|$)/g,
];

const LINK_PATTERN = /\b(https?:\/\/|www\.)[^\s<>"']+|\bjavascript:[^\s]+/gi;

export function sanitizeRequest(raw: string): { text: string; removed: RemovedKind[] } {
  const removed = new Set<RemovedKind>();
  let text = raw;
  for (const re of CODE_PATTERNS)
    text = text.replace(re, () => {
      removed.add("code");
      return " ";
    });
  text = text.replace(LINK_PATTERN, () => {
    removed.add("link");
    return " ";
  });
  return { text: text.replace(/[ \t]{2,}/g, " ").trim(), removed: [...removed] };
}

// Runs of neighbouring keys that do not occur inside English or Indonesian words.
const KEY_MASH = /asdf|sdfg|dfgh|fghj|ghjk|hjkl|jkl;|qwer|uiop|zxcv|xcvb|cvbn|vbnm/i;

function isJunkWord(word: string) {
  if (/(.)\1{3,}/u.test(word)) return true;
  if (KEY_MASH.test(word)) return true;
  if (!/^[a-z]+$/i.test(word)) return false;
  // No vowel at all, or six consonants in a row ("strengths" has five).
  return (word.length >= 4 && !/[aeiouy]/i.test(word)) || /[bcdfghjklmnpqrstvwxz]{6,}/i.test(word);
}

/**
 * True for symbols, numbers alone, repeated characters and keyboard mashing.
 * Text in other scripts (Chinese, Arabic...) is never judged by these rules.
 */
export function isGibberish(text: string, hasProductSignal: boolean) {
  const words = text.match(/\p{L}+/gu);
  if (!words) return true;
  const letters = words.join("");
  if (letters.length < 2) return true;
  if (/^(.)\1+$/u.test(letters)) return true;
  if (hasProductSignal) return false;
  const latin = words.filter((w) => /^\p{Script=Latin}+$/u.test(w));
  if (latin.length < words.length / 2) return false;
  return latin.filter(isJunkWord).length > latin.length / 2;
}
