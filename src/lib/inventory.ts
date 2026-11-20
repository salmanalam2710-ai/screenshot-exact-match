import type { Category, Condition, Marketplace } from "@/lib/research/types";

export type InventoryStatus = "sourced" | "listed" | "sold" | "returned";
export const INVENTORY_STATUSES: InventoryStatus[] = ["sourced", "listed", "sold", "returned"];

export interface InventoryItem {
  id: string;
  name: string;
  image?: string | undefined;
  category: Category;
  purchaseDate: string;
  /** Cost per unit. */
  purchaseCost: number;
  quantity: number;
  condition: Condition;
  marketplace: Marketplace;
  listingPrice?: number | undefined;
  /** Total received for the line. */
  salePrice?: number | undefined;
  saleDate?: string | undefined;
  sellingFees?: number | undefined;
  postage?: number | undefined;
  extraExpenses?: number | undefined;
  status: InventoryStatus;
  isDemo?: boolean | undefined;
  createdAt: string;
}

export function itemCost(i: InventoryItem) {
  return i.purchaseCost * i.quantity;
}

/** Realised profit — only for sold items, only from recorded numbers. */
export function realisedProfit(i: InventoryItem): number | null {
  if (i.status !== "sold" || i.salePrice === undefined) return null;
  return i.salePrice - (i.sellingFees ?? 0) - (i.postage ?? 0) - (i.extraExpenses ?? 0) - itemCost(i);
}

/** Estimated profit on unsold stock from its listing price (before fees/postage unless recorded). */
export function estimatedProfit(i: InventoryItem): number | null {
  if (i.status === "sold" || i.status === "returned" || i.listingPrice === undefined) return null;
  return i.listingPrice * i.quantity - (i.sellingFees ?? 0) - (i.postage ?? 0) - (i.extraExpenses ?? 0) - itemCost(i);
}

export interface InventorySummary {
  invested: number;
  unsoldValue: number;
  unsoldCount: number;
  revenue: number;
  realisedProfit: number;
  soldCount: number;
  averageProfitPerSold: number | null;
  /** null until at least 5 non-returned items exist. */
  sellThroughRate: number | null;
  estimatedUnsoldProfit: number;
}

export function summariseInventory(items: InventoryItem[]): InventorySummary {
  let invested = 0, unsoldValue = 0, unsoldCount = 0, revenue = 0, realised = 0, soldCount = 0, est = 0, active = 0;
  for (const i of items) {
    invested += itemCost(i);
    if (i.status === "sourced" || i.status === "listed") {
      unsoldValue += itemCost(i);
      unsoldCount += i.quantity;
      est += estimatedProfit(i) ?? 0;
      active += 1;
    }
    if (i.status === "sold") {
      revenue += i.salePrice ?? 0;
      realised += realisedProfit(i) ?? 0;
      soldCount += 1;
      active += 1;
    }
  }
  return {
    invested,
    unsoldValue,
    unsoldCount,
    revenue,
    realisedProfit: realised,
    soldCount,
    averageProfitPerSold: soldCount ? realised / soldCount : null,
    sellThroughRate: active >= 5 ? (soldCount / active) * 100 : null,
    estimatedUnsoldProfit: est,
  };
}
