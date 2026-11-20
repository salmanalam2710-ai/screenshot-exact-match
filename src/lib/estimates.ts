import { DEMO_LISTINGS, DEMO_SOLD } from "@/lib/research/demo-data";
import { FEE_PRESETS } from "@/lib/fees";
import { calculateProfit } from "@/lib/profit";
import { median, summariseSold } from "@/lib/research/stats";
import type { Marketplace } from "@/lib/research/types";
import type { CostDefaults } from "@/lib/store";

/** Demo-only resale estimate: median sold (outliers excluded), else median asking price. */
export function demoResaleEstimate(productId: string): { price: number; basis: "sold" | "asking" } | null {
  const sold = DEMO_SOLD[productId];
  if (sold && sold.length >= 3) {
    const m = summariseSold(sold.map((s) => s.price)).median;
    if (m !== null) return { price: m, basis: "sold" };
  }
  const all = Object.values(DEMO_LISTINGS[productId] ?? {}).flat().map((l) => l.price);
  const m = median(all);
  return m === null ? null : { price: m, basis: "asking" };
}

export function quickProfit(buy: number, sell: number, marketplace: Marketplace, d: CostDefaults) {
  const fee = FEE_PRESETS[marketplace];
  return calculateProfit({
    purchasePrice: buy,
    sellingPrice: sell,
    feePercent: fee.feePercent,
    feeFixed: fee.feeFixed,
    sellerPostage: d.sellerPostage,
    packaging: d.packaging,
    preparation: d.preparation,
    other: d.other,
    buyerPostage: 0,
  });
}
