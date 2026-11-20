import type { Product, SearchMatch } from "./types";

export function normaliseQuery(q: string): string {
  return q
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9:.\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Digits-only strings of 8–14 chars are treated as barcodes (EAN-8, UPC-A, EAN-13, GTIN-14). */
export function looksLikeBarcode(q: string): boolean {
  return /^\d{8,14}$/.test(q.replace(/[\s-]/g, ""));
}

function compact(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}

/**
 * Rank products against a query.
 * - exact: barcode or full model number matches
 * - close: every search word appears in the product's name/brand/model/keywords
 * - possible: at least half of the words match (shown, but flagged)
 */
export function matchProducts(query: string, products: Product[]): SearchMatch[] {
  const q = normaliseQuery(query);
  if (!q) return [];

  if (looksLikeBarcode(q)) {
    const code = q.replace(/[\s-]/g, "");
    return products
      .filter((p) => p.barcode === code)
      .map((product) => ({ product, quality: "exact" as const, reason: "Barcode match", score: 1 }));
  }

  const tokens = q.split(" ").filter((t) => t.length > 1 || /\d/.test(t));
  const qCompact = compact(q);
  const results: SearchMatch[] = [];

  for (const product of products) {
    const modelCompact = compact(product.model);
    if (modelCompact && (qCompact === modelCompact || tokens.some((t) => compact(t) === modelCompact))) {
      results.push({ product, quality: "exact", reason: "Model number match", score: 1 });
      continue;
    }
    const haystack = normaliseQuery(
      [product.name, product.brand, product.model, product.category, product.variant ?? "", ...product.keywords].join(" "),
    );
    const words = new Set(haystack.split(" "));
    const hit = tokens.filter((t) => words.has(t) || (t.length >= 4 && haystack.includes(t))).length;
    if (tokens.length === 0) continue;
    const score = hit / tokens.length;
    if (score === 1) results.push({ product, quality: "close", reason: "All search words match", score: 0.9 });
    else if (score >= 0.5) results.push({ product, quality: "possible", reason: `${hit} of ${tokens.length} words match`, score: score * 0.8 });
  }

  return results.sort((a, b) => b.score - a.score);
}
