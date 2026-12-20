import "server-only";
import { DOCUMENT_TYPES, IMAGE_TYPES, MAX_DOCUMENT_BYTES, MAX_IMAGE_BYTES } from "./files";

/*
 * Upload checks, run on the server for every file.
 *
 *   browser says "image/png"  ──✗ not trusted
 *   first bytes of the file   ──✓ decide the real type
 *
 * We never trust the file name or the browser-declared MIME type. The stored
 * type comes from the file's magic bytes, so an HTML or SVG file renamed to
 * ".png" is rejected and can never be served back as a script.
 */

export type Upload = { filename: string; mimeType: string; size: number; data: Uint8Array<ArrayBuffer> };
export type UploadKind = "image" | "document";
type Result = { ok: true; file: Upload } | { ok: false; error: "fileTooLarge" | "fileType" | "required" };

function sniff(bytes: Buffer): string | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  if (bytes.length >= 5 && bytes.toString("ascii", 0, 5) === "%PDF-") return "application/pdf";
  return null;
}

/** A FormData entry that is a real, non-empty file. */
export function isFile(v: FormDataEntryValue | null): v is File {
  return typeof v === "object" && v !== null && "arrayBuffer" in v && v.size > 0;
}

export async function readUpload(entry: FormDataEntryValue | null, kind: UploadKind): Promise<Result> {
  if (!isFile(entry)) return { ok: false, error: "required" };
  const max = kind === "image" ? MAX_IMAGE_BYTES : MAX_DOCUMENT_BYTES;
  if (entry.size > max) return { ok: false, error: "fileTooLarge" };

  const bytes = await entry.arrayBuffer();
  const data = new Uint8Array(bytes);
  const mimeType = sniff(Buffer.from(bytes));
  const allowed: readonly string[] = kind === "image" ? IMAGE_TYPES : DOCUMENT_TYPES;
  if (!mimeType || !allowed.includes(mimeType)) return { ok: false, error: "fileType" };

  // Keep only a safe display name; it is never used as a path.
  const filename = entry.name.replace(/[^\w.\- ]+/g, "_").slice(-120) || "file";
  return { ok: true, file: { filename, mimeType, size: data.length, data } };
}
