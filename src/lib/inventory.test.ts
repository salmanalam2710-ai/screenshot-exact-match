import { describe, expect, it } from "vitest";
import { realisedProfit, summariseInventory, type InventoryItem } from "./inventory";

const mk = (o: Partial<InventoryItem>): InventoryItem => ({
  id: Math.random().toString(),
  name: "Item",
  category: "Clothing",
  purchaseDate: "2026-11-01",
  purchaseCost: 10,
  quantity: 1,
  condition: "Used – Good",
  marketplace: "vinted",
  status: "sourced",
  createdAt: "2026-11-01",
  ...o,
});

describe("inventory", () => {
  it("realised profit = sale − fees − postage − extras − cost", () => {
    expect(realisedProfit(mk({ status: "sold", salePrice: 40, sellingFees: 2, postage: 3, extraExpenses: 1 }))).toBe(24);
  });

  it("unsold items have no realised profit", () => {
    expect(realisedProfit(mk({ status: "listed", listingPrice: 40 }))).toBeNull();
  });

  it("summary separates realised from estimated and skips sell-through under 5 items", () => {
    const s = summariseInventory([
      mk({ status: "sold", salePrice: 30 }),
      mk({ status: "listed", listingPrice: 25 }),
      mk({ status: "returned" }),
    ]);
    expect(s.invested).toBe(30);
    expect(s.unsoldValue).toBe(10);
    expect(s.revenue).toBe(30);
    expect(s.realisedProfit).toBe(20);
    expect(s.estimatedUnsoldProfit).toBe(15);
    expect(s.sellThroughRate).toBeNull();
  });

  it("sell-through = sold / (sold + unsold) once 5 items exist", () => {
    const items = [
      mk({ status: "sold", salePrice: 20 }),
      mk({ status: "sold", salePrice: 20 }),
      mk({}),
      mk({}),
      mk({ status: "listed" }),
    ];
    expect(summariseInventory(items).sellThroughRate).toBe(40);
  });
});
