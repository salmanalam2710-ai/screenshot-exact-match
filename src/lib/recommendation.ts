import type { MatchQuality } from "@/lib/research/types";

export type RecommendationLabel =
  | "Worth investigating"
  | "Potential opportunity"
  | "Low expected profit"
  | "Insufficient data";

export interface RecommendationInput {
  netProfit: number;
  roi: number | null;
  soldCount: number;
  listingCount: number;
  matchQuality: MatchQuality;
  /** Days since the newest data point; null when unknown. */
  dataAgeDays: number | null;
  isDemoData: boolean;
}

export interface Recommendation {
  label: RecommendationLabel;
  tone: "positive" | "info" | "warning" | "muted";
  reasons: string[];
}

/** Thresholds are deliberately conservative and kept in one place. */
export const THRESHOLDS = {
  minSoldForConfidence: 5,
  minEvidence: 3,
  lowProfitGBP: 5,
  lowRoiPercent: 25,
  strongProfitGBP: 15,
  strongRoiPercent: 75,
  staleDays: 30,
} as const;

export function recommend(i: RecommendationInput): Recommendation {
  const reasons: string[] = [];
  const t = THRESHOLDS;

  if (i.isDemoData) reasons.push("Based on fictional demo data — not a real market signal.");

  if (i.soldCount < t.minEvidence && i.listingCount < t.minEvidence) {
    reasons.push(`Only ${i.soldCount} sold and ${i.listingCount} listed comparables found.`);
    return { label: "Insufficient data", tone: "muted", reasons };
  }

  reasons.push(
    i.soldCount > 0
      ? `${i.soldCount} comparable completed sale${i.soldCount === 1 ? "" : "s"}.`
      : "No completed sales — estimate relies on asking prices, which are often higher than sold prices.",
  );
  reasons.push(`${i.listingCount} comparable listing${i.listingCount === 1 ? "" : "s"} currently for sale.`);

  if (i.matchQuality !== "exact") reasons.push("Product match is not exact — check model, size and version.");
  if (i.dataAgeDays !== null && i.dataAgeDays > t.staleDays) reasons.push(`Price data is ${Math.round(i.dataAgeDays)} days old.`);

  const roiText = i.roi === null ? "ROI unknown" : `${i.roi.toFixed(0)}% ROI`;
  if (i.netProfit < t.lowProfitGBP || (i.roi !== null && i.roi < t.lowRoiPercent)) {
    reasons.unshift(`Estimated net profit £${i.netProfit.toFixed(2)} (${roiText}) is below your comfort zone.`);
    return { label: "Low expected profit", tone: "warning", reasons };
  }

  const strong =
    i.netProfit >= t.strongProfitGBP &&
    (i.roi === null || i.roi >= t.strongRoiPercent) &&
    i.soldCount >= t.minSoldForConfidence &&
    i.matchQuality === "exact";

  reasons.unshift(`Estimated net profit £${i.netProfit.toFixed(2)} (${roiText}).`);
  if (strong) return { label: "Worth investigating", tone: "positive", reasons };
  return { label: "Potential opportunity", tone: "info", reasons };
}
