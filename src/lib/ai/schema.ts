import "server-only";
import { z } from "zod";
import { sourcingBriefSchema } from "./brief";

/** A node in a JSON Schema object produced by zod. */
type JsonSchemaNode = Record<string, unknown>;

// Constraints that are useful in zod validation but are not supported by every
// provider's strict structured-output mode (Grok/OpenAI rejects several of them).
const STRIP_KEYS = new Set(["$schema", "$id", "minimum", "maximum", "exclusiveMinimum", "exclusiveMaximum", "multipleOf", "minLength", "maxLength", "pattern", "format"]);

function sanitise(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(sanitise);
  if (!node || typeof node !== "object") return node;
  const out: JsonSchemaNode = {};
  for (const [key, value] of Object.entries(node as JsonSchemaNode)) {
    if (STRIP_KEYS.has(key)) continue;
    out[key] = sanitise(value);
  }
  if (out.type === "object") out.additionalProperties = false;
  return out;
}

/** JSON Schema shared by every structured-output provider. */
export const briefJsonSchema = sanitise(z.toJSONSchema(sourcingBriefSchema)) as JsonSchemaNode;
