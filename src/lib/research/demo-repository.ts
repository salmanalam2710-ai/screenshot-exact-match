import { DEMO_LISTINGS, DEMO_PRODUCTS, DEMO_SNAPSHOT_TIME, DEMO_SOLD, DEMO_SOURCE_LABEL } from "./demo-data";
import { matchProducts } from "./search";
import { MARKETPLACES, MARKETPLACE_LABEL, type ResearchRepository } from "./types";

import { searchEbayListings } from "./ebay.functions";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Demo catalogue + live eBay search. Product pages still use demo data; Swap for live providers without touching the UI. */
export const demoRepository: ResearchRepository = {
  async search(query) {
    await wait(220);
    return matchProducts(query, DEMO_PRODUCTS);
  },
  async getProduct(id) {
    await wait(80);
    return DEMO_PRODUCTS.find((p) => p.id === id) ?? null;
  },
  async listProducts() {
    return DEMO_PRODUCTS;
  },
  async getMarketplaceSnapshots(productId) {
    await wait(260);
    const byMk = DEMO_LISTINGS[productId] ?? {};
    return MARKETPLACES.map((mk) => ({
      marketplace: mk,
      status: "demo" as const,
      sourceLabel: DEMO_SOURCE_LABEL,
      lastUpdated: DEMO_SNAPSHOT_TIME,
      listings: byMk[mk] ?? [],
      message: `Live ${MARKETPLACE_LABEL[mk]} integration not connected — showing fictional demo asking prices.`,
    }));
  },
  /** Live: calls eBay's Browse API on the server. */
  async searchMarketplace(query, barcode) {
    return searchEbayListings({ data: { query, gtin: barcode } });
  },
  async getSoldResearch(productId) {
    await wait(300);
    const sales = DEMO_SOLD[productId];
    if (!sales) {
      return {
        status: "not_connected" as const,
        sourceLabel: "No completed-sale source",
        sales: [],
        message:
          "No completed-sale data for this item. You can still use asking prices above, but treat them as a ceiling, not what items actually sell for.",
      };
    }
    return { status: "demo" as const, sourceLabel: DEMO_SOURCE_LABEL, lastUpdated: DEMO_SNAPSHOT_TIME, sales };
  },
};
