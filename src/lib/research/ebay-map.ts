import type { Condition, Listing } from "./types";

/** Subset of an eBay Browse API itemSummary that Profitly uses. */
export interface EbayItemSummary {
  itemId?: string;
  title?: string;
  price?: { value?: string; currency?: string };
  condition?: string;
  conditionId?: string;
  itemWebUrl?: string;
  itemLocation?: { city?: string; postalCode?: string; country?: string };
  image?: { imageUrl?: string };
  thumbnailImages?: { imageUrl?: string }[];
}

/** eBay condition id/text → Profitly condition. Returns null for items we exclude (e.g. for parts). */
export function mapEbayCondition(conditionId?: string, conditionText?: string): Condition | null {
  const text = (conditionText ?? "").toLowerCase();
  if (text.includes("with tags")) return "New with tags";
  const id = Number(conditionId);
  if (!Number.isFinite(id) || id <= 0) return text.startsWith("new") ? "New" : "Used – Good";
  if (id === 7000) return null; // for parts / not working
  if (id < 2000) return "New";
  if (id < 3000) return "Used – Excellent"; // refurbished grades
  if (id === 4000) return "Used – Excellent"; // very good
  if (id === 6000) return "Used – Fair"; // acceptable
  return "Used – Good"; // 3000 used, 5000 good
}

/** Map eBay items to listings: GBP only, valid price, real eBay link required. */
export function mapEbayItems(items: EbayItemSummary[]): Listing[] {
  const out: Listing[] = [];
  for (const it of items) {
    const price = Number(it.price?.value);
    if (it.price?.currency !== "GBP" || !Number.isFinite(price) || price <= 0) continue;
    if (!it.itemWebUrl || !it.itemId) continue;
    const condition = mapEbayCondition(it.conditionId, it.condition);
    if (!condition) continue;
    const loc = it.itemLocation?.city || it.itemLocation?.postalCode;
    const image = it.image?.imageUrl ?? it.thumbnailImages?.[0]?.imageUrl;
    out.push({
      id: it.itemId,
      title: it.title ?? "Untitled listing",
      price,
      condition,
      url: it.itemWebUrl,
      ...(loc ? { location: loc } : {}),
      ...(image ? { image } : {}),
    });
  }
  return out;
}

/**
 * Barcode forms to try on eBay, in order. Sellers store the same code as UPC-A (12),
 * EAN-13 or GTIN-14, so a scanned 13-digit "0…" code may only match its 12-digit form.
 */
export function gtinVariants(code: string): string[] {
  const digits = code.replace(/\D/g, "");
  if (!/^\d{8,14}$/.test(digits)) return [];
  const core = digits.replace(/^0+/, "");
  const out = [digits];
  for (const len of [12, 13, 14]) {
    if (core.length <= len) out.push(core.padStart(len, "0"));
  }
  return [...new Set(out)];
}
