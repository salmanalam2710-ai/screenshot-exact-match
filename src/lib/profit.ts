/**
 * Profitly's core financial maths. Pure functions, no rounding until display.
 *
 * Selling fees = feePercent% × (selling price + buyer-paid postage) + fixed fee per sale.
 * Total costs  = purchase + fees + seller postage + packaging + preparation + other.
 * Net profit   = selling price + buyer-paid postage − (total costs).
 * When buyer-paid postage is 0 this is exactly the spec formula.
 */

export interface CostInputs {
  /** Fee as a percentage of the sale (e.g. 12.8 for 12.8%). */
  feePercent: number;
  /** Fixed fee charged per sale, in GBP. */
  feeFixed: number;
  sellerPostage: number;
  packaging: number;
  preparation: number;
  other: number;
  /** Postage paid by the buyer to the seller (income). Optional. */
  buyerPostage: number;
}

export interface ProfitInputs extends CostInputs {
  purchasePrice: number;
  sellingPrice: number;
}

export interface ProfitResult {
  sellingFees: number;
  /** Seller-side running costs excluding purchase and fees. */
  operatingCosts: number;
  totalCosts: number;
  revenue: number;
  netProfit: number;
  /** null when purchase price is 0 (ROI undefined). */
  roi: number | null;
  /** null when selling price is 0. */
  margin: number | null;
  /** null when fees take 100% or more of the sale. */
  breakEvenSellingPrice: number | null;
}

export function sellingFees(sellingPrice: number, c: Pick<CostInputs, "feePercent" | "feeFixed" | "buyerPostage">) {
  if (sellingPrice <= 0) return 0;
  return (c.feePercent / 100) * (sellingPrice + c.buyerPostage) + c.feeFixed;
}

function operating(c: CostInputs) {
  return c.sellerPostage + c.packaging + c.preparation + c.other;
}

export function calculateProfit(i: ProfitInputs): ProfitResult {
  const fees = sellingFees(i.sellingPrice, i);
  const operatingCosts = operating(i);
  const totalCosts = i.purchasePrice + fees + operatingCosts;
  const revenue = i.sellingPrice > 0 ? i.sellingPrice + i.buyerPostage : 0;
  const netProfit = revenue - totalCosts;
  return {
    sellingFees: fees,
    operatingCosts,
    totalCosts,
    revenue,
    netProfit,
    roi: i.purchasePrice > 0 ? (netProfit / i.purchasePrice) * 100 : null,
    margin: i.sellingPrice > 0 ? (netProfit / i.sellingPrice) * 100 : null,
    breakEvenSellingPrice: breakEvenPrice(i),
  };
}

/** Selling price at which net profit is exactly zero. */
export function breakEvenPrice(i: ProfitInputs): number | null {
  const keep = 1 - i.feePercent / 100;
  if (keep <= 0) return null;
  const fixed = i.purchasePrice + operating(i) + i.feeFixed;
  return Math.max(0, fixed / keep - i.buyerPostage);
}

export interface MaxBuyInputs extends CostInputs {
  sellingPrice: number;
  targetProfit: number;
}

/**
 * Maximum purchase price = selling price (+ buyer postage) − fees − seller postage − packaging
 * − preparation − other − target profit. Can be negative: no buy price hits the target.
 */
export function maxBuyPrice(i: MaxBuyInputs): number {
  const revenue = i.sellingPrice > 0 ? i.sellingPrice + i.buyerPostage : 0;
  return revenue - sellingFees(i.sellingPrice, i) - operating(i) - i.targetProfit;
}

export type ProfitTone = "positive" | "neutral" | "negative";

/** Within ±1p counts as break-even. */
export function profitTone(netProfit: number): ProfitTone {
  if (netProfit > 0.005) return "positive";
  if (netProfit < -0.005) return "negative";
  return "neutral";
}
