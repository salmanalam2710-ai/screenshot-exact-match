export type Marketplace = "ebay" | "vinted" | "depop";
export const MARKETPLACES: Marketplace[] = ["ebay", "vinted", "depop"];
export const MARKETPLACE_LABEL: Record<Marketplace, string> = {
  ebay: "eBay",
  vinted: "Vinted",
  depop: "Depop",
};

export type Category = "Clothing" | "Electronics" | "Trainers" | "Collectibles" | "Home";
export const CATEGORIES: Category[] = ["Clothing", "Trainers", "Electronics", "Collectibles", "Home"];

export type Condition = "New with tags" | "New" | "Used – Excellent" | "Used – Good" | "Used – Fair";
export const CONDITIONS: Condition[] = ["New with tags", "New", "Used – Excellent", "Used – Good", "Used – Fair"];

export interface Product {
  id: string;
  name: string;
  brand: string;
  model: string;
  category: Category;
  barcode?: string;
  identifiers: { label: string; value: string }[];
  /** Size / colour / version notes that change resale value. */
  variant?: string;
  image?: string;
  keywords: string[];
  /** Fictional typical charity-shop / car-boot price for the demo calculator. */
  demoSourcePrice: number;
  isDemo: boolean;
}

/** Where a block of data came from. */
export type SourceStatus = "live" | "demo" | "not_connected" | "error";

export interface Listing {
  id: string;
  title: string;
  price: number;
  condition: Condition;
  location?: string;
  /** Only set for real listings from a permitted source. Never invented. */
  url?: string;
  /** Listing photo URL from the marketplace (live data only). */
  image?: string;
}

export interface MarketplaceSnapshot {
  marketplace: Marketplace;
  status: SourceStatus;
  sourceLabel: string;
  /** ISO time the data was fetched/snapshotted. */
  lastUpdated?: string;
  listings: Listing[];
  /** Total matching listings reported by the marketplace (may exceed listings returned). */
  total?: number;
  message?: string;
}

export interface SoldComp {
  id: string;
  title: string;
  price: number;
  date: string;
  condition: Condition;
  marketplace: Marketplace;
}

export interface SoldResearch {
  status: SourceStatus;
  sourceLabel: string;
  lastUpdated?: string;
  sales: SoldComp[];
  message?: string;
}

export type MatchQuality = "exact" | "close" | "possible";

export interface SearchMatch {
  product: Product;
  quality: MatchQuality;
  reason: string;
  score: number;
}

/**
 * The single seam between UI and data. The demo implementation lives in demo-repository.ts;
 * live providers (eBay Browse API etc.) will implement the same interface server-side.
 */
export interface ResearchRepository {
  search(query: string): Promise<SearchMatch[]>;
  getProduct(id: string): Promise<Product | null>;
  getMarketplaceSnapshots(productId: string): Promise<MarketplaceSnapshot[]>;
  getSoldResearch(productId: string): Promise<SoldResearch>;
  listProducts(): Promise<Product[]>;
  /** Live marketplace search for any free-text query or barcode (eBay UK asking prices). */
  searchMarketplace(query: string, barcode?: string): Promise<MarketplaceSnapshot>;
}
