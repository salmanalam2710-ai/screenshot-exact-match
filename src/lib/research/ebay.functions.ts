import { createServerFn } from "@tanstack/react-start";
import { searchEbayUk } from "./ebay.server";

export const searchEbayListings = createServerFn({ method: "GET" })
  .validator((input: { query: string; gtin?: string | undefined }) => {
    const query = String(input?.query ?? "").trim().slice(0, 120);
    if (!query) throw new Error("Enter something to search for.");
    const gtin = input?.gtin && /^\d{8,14}$/.test(input.gtin) ? input.gtin : undefined;
    return { query, gtin };
  })
  .handler(({ data }) => searchEbayUk(data.query, data.gtin));
