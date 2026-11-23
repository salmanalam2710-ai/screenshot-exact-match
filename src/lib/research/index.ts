import { queryOptions } from "@tanstack/react-query";
import { demoRepository } from "./demo-repository";
import type { ResearchRepository } from "./types";

/** The active data source. Replace with a live, server-backed repository in Phase 2. */
export const research: ResearchRepository = demoRepository;
export const DATA_MODE: "demo" | "live" = "demo";

export const searchQuery = (q: string) =>
  queryOptions({ queryKey: ["search", q], queryFn: () => research.search(q), staleTime: 60_000 });

export const productQuery = (id: string) =>
  queryOptions({ queryKey: ["product", id], queryFn: () => research.getProduct(id), staleTime: Infinity });

export const productsQuery = () =>
  queryOptions({ queryKey: ["products"], queryFn: () => research.listProducts(), staleTime: Infinity });

export const marketplaceQuery = (id: string) =>
  queryOptions({ queryKey: ["marketplaces", id], queryFn: () => research.getMarketplaceSnapshots(id), staleTime: 5 * 60_000 });

export const soldQuery = (id: string) =>
  queryOptions({ queryKey: ["sold", id], queryFn: () => research.getSoldResearch(id), staleTime: 5 * 60_000 });

export const liveMarketplaceQuery = (q: string, barcode?: string) =>
  queryOptions({
    queryKey: ["live-marketplace", q, barcode ?? null],
    queryFn: () => research.searchMarketplace(q, barcode),
    staleTime: 10 * 60_000,
    retry: false,
  });

export * from "./types";
