import { describe, expect, it } from "vitest";
import { recommend, type RecommendationInput } from "./recommendation";

const strong: RecommendationInput = {
  netProfit: 30,
  roi: 150,
  soldCount: 8,
  listingCount: 10,
  matchQuality: "exact",
  dataAgeDays: 2,
  isDemoData: false,
};

describe("buy / pass recommendation", () => {
  it("strong profit with enough sold comps and an exact match is worth investigating", () => {
    expect(recommend(strong).label).toBe("Worth investigating");
  });

  it("fewer than 3 sold and 3 listed comparables is insufficient data", () => {
    expect(recommend({ ...strong, soldCount: 2, listingCount: 2 }).label).toBe("Insufficient data");
  });

  it("net profit under £5 is low expected profit", () => {
    expect(recommend({ ...strong, netProfit: 4, roi: 40 }).label).toBe("Low expected profit");
  });

  it("ROI under 25% is low expected profit", () => {
    expect(recommend({ ...strong, netProfit: 20, roi: 20 }).label).toBe("Low expected profit");
  });

  it("a non-exact match downgrades to potential opportunity", () => {
    expect(recommend({ ...strong, matchQuality: "close" }).label).toBe("Potential opportunity");
  });

  it("always explains when data is demo", () => {
    expect(recommend({ ...strong, isDemoData: true }).reasons.some((r) => /demo/i.test(r))).toBe(true);
  });
});
