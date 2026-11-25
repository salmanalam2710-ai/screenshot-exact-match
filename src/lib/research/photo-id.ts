/** Photo identification result returned by the server (an AI guess, never verified data). */
export type Confidence = "high" | "medium" | "low";
export interface PhotoIdentification {
  identified: boolean;
  productName: string;
  brand: string | null;
  model: string | null;
  searchPhrase: string;
  confidence: Confidence;
}

const MAX_IMAGE_CHARS = 2_000_000;

/** Accept only small JPEG/PNG/WebP data URLs. */
export function validateImageDataUrl(input: unknown): string {
  const s = typeof input === "string" ? input : "";
  if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s)) throw new Error("Please choose a JPEG, PNG or WebP photo.");
  if (s.length > MAX_IMAGE_CHARS) throw new Error("That photo is too large. Try another one.");
  return s;
}

const clean = (v: unknown, max = 100) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

/** Turn the model's raw JSON text into a safe result. Unusable output = not identified. */
export function parseIdentification(raw: string): PhotoIdentification {
  let o: Record<string, unknown> = {};
  try { o = JSON.parse(raw) as Record<string, unknown>; } catch { /* treated as not identified */ }
  const productName = clean(o["productName"]);
  const brand = clean(o["brand"]) || null;
  const model = clean(o["model"]) || null;
  const searchPhrase = clean(o["searchPhrase"], 80) || [brand, model].filter(Boolean).join(" ") || productName;
  const c = o["confidence"];
  const confidence: Confidence = c === "high" || c === "medium" ? c : "low";
  const identified = o["identified"] === true && searchPhrase.length > 0;
  return { identified, productName: productName || searchPhrase, brand, model, searchPhrase, confidence };
}
