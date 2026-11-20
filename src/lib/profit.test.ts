import { describe, expect, it } from "vitest";
import { breakEvenPrice, calculateProfit, maxBuyPrice, profitTone, type ProfitInputs } from "./profit";

const base: ProfitInputs = {
  purchasePrice: 10,
  sellingPrice: 40,
  feePercent: 10,
  feeFixed: 0.3,
  sellerPostage: 3.5,
  packaging: 0.5,
  preparation: 1,
  other: 0,
  buyerPostage: 0,
};

describe("profit calculator", () => {
  it("total costs = purchase + fees + postage + packaging + prep + other", () => {
    const r = calculateProfit(base);
    expect(r.sellingFees).toBeCloseTo(4.3, 6);
    expect(r.totalCosts).toBeCloseTo(19.3, 6);
  });

  it("net profit = selling price − all costs − purchase price", () => {
    expect(calculateProfit(base).netProfit).toBeCloseTo(20.7, 6);
  });

  it("ROI = net profit / purchase price × 100", () => {
    expect(calculateProfit(base).roi).toBeCloseTo(207, 6);
  });

  it("ROI is undefined when purchase price is zero", () => {
    expect(calculateProfit({ ...base, purchasePrice: 0 }).roi).toBeNull();
  });

  it("margin = net profit / selling price × 100", () => {
    expect(calculateProfit(base).margin).toBeCloseTo(51.75, 6);
  });

  it("margin is undefined when selling price is zero", () => {
    expect(calculateProfit({ ...base, sellingPrice: 0 }).margin).toBeNull();
  });

  it("break-even selling price gives exactly zero profit", () => {
    const be = breakEvenPrice(base);
    expect(be).toBeCloseTo(17, 6);
    expect(calculateProfit({ ...base, sellingPrice: be ?? 0 }).netProfit).toBeCloseTo(0, 6);
  });

  it("buyer-paid postage adds to income", () => {
    const r = calculateProfit({ ...base, feePercent: 0, feeFixed: 0, buyerPostage: 4 });
    expect(r.netProfit).toBeCloseTo(29, 6);
  });
});

describe("maximum buy price", () => {
  it("max buy = selling price − fees − postage − packaging − prep − other − target profit", () => {
    expect(maxBuyPrice({ ...base, targetProfit: 10 })).toBeCloseTo(20.7, 6);
  });

  it("buying at the max buy price earns exactly the target profit", () => {
    const max = maxBuyPrice({ ...base, targetProfit: 12 });
    expect(calculateProfit({ ...base, purchasePrice: max }).netProfit).toBeCloseTo(12, 6);
  });

  it("goes negative when the target cannot be met", () => {
    expect(maxBuyPrice({ ...base, sellingPrice: 8, targetProfit: 10 })).toBeLessThan(0);
  });
});

describe("profit tone", () => {
  it("classifies positive, break-even and negative", () => {
    expect(profitTone(2)).toBe("positive");
    expect(profitTone(0)).toBe("neutral");
    expect(profitTone(-0.5)).toBe("negative");
  });
});
