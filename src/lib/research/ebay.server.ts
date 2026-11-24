import { gtinVariants, mapEbayItems, type EbayItemSummary } from "./ebay-map";
import type { MarketplaceSnapshot } from "./types";

let cached: { token: string; expires: number; host: string } | null = null;

/** Undo common copy-paste damage: smart dashes, non-breaking/zero-width spaces, stray whitespace. */
function clean(v: string | undefined) {
  return v
    ?.replace(/[\u2010-\u2015\u2212]/g, "-")
    .replace(/[\s\u00a0\u200b-\u200d\ufeff]/g, "");
}

function config() {
  const id = clean(process.env["EBAY_CLIENT_ID"]);
  const secret = clean(process.env["EBAY_CLIENT_SECRET"]);
  if (!id || !secret) return null;
  const sandbox = id.includes("-SBX-");
  return { id, secret, sandbox, host: sandbox ? "https://api.sandbox.ebay.com" : "https://api.ebay.com" };
}

async function getToken(c: NonNullable<ReturnType<typeof config>>) {
  if (/[^\x21-\x7e]/.test(c.id + c.secret)) throw new Error("The saved eBay keys contain an unusual character — re-copy them from eBay.");
  if (cached && cached.host === c.host && cached.expires > Date.now() + 60_000) return cached.token;
  const res = await fetch(`${c.host}/identity/v1/oauth2/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${btoa(`${c.id}:${c.secret}`)}`,
    },
    body: new URLSearchParams({ grant_type: "client_credentials", scope: "https://api.ebay.com/oauth/api_scope" }),
  });
  if (!res.ok) {
    const body = await res.text();
    console.error(`eBay token request failed [${res.status}]: ${body}`);
    throw new Error(res.status === 401 ? "eBay rejected the keys — check the Client ID and Client Secret." : `eBay sign-in failed (${res.status}).`);
  }
  const json = (await res.json()) as { access_token: string; expires_in: number };
  cached = { token: json.access_token, expires: Date.now() + json.expires_in * 1000, host: c.host };
  return json.access_token;
}

/** Search active eBay UK Buy It Now listings (asking prices). Never throws. */
export async function searchEbayUk(query: string, gtin?: string): Promise<MarketplaceSnapshot & { total: number }> {
  const c = config();
  if (!c) {
    return { marketplace: "ebay", status: "not_connected", sourceLabel: "eBay Browse API", listings: [], total: 0, message: "eBay keys are not set up." };
  }
  const sourceLabel = c.sandbox ? "eBay sandbox (test data, not real prices)" : "eBay UK · live Buy It Now listings";
  try {
    const token = await getToken(c);
    const browse = async (key: "q" | "gtin", value: string) => {
      const params = new URLSearchParams({ limit: "50", filter: "buyingOptions:{FIXED_PRICE},priceCurrency:GBP", [key]: value });
      const res = await fetch(`${c.host}/buy/browse/v1/item_summary/search?${params}`, {
        headers: { Authorization: `Bearer ${token}`, "X-EBAY-C-MARKETPLACE-ID": "EBAY_GB", "Accept-Language": "en-GB" },
      });
      if (!res.ok) {
        const body = await res.text();
        console.error(`eBay search failed [${res.status}]: ${body}`);
        throw new Error(`eBay search failed (${res.status}). Try again shortly.`);
      }
      return (await res.json()) as { total?: number; itemSummaries?: EbayItemSummary[] };
    };

    let json: { total?: number; itemSummaries?: EbayItemSummary[] } = {};
    let note: string | undefined;
    if (gtin) {
      // Sellers tag barcodes in different forms; try each, then fall back to listings that mention the number.
      for (const code of gtinVariants(gtin)) {
        json = await browse("gtin", code);
        if (json.itemSummaries?.length) break;
      }
      if (!json.itemSummaries?.length) {
        json = await browse("q", gtin);
        if (json.itemSummaries?.length) note = "No listings are tagged with this barcode — these mention the number, so check they're the same item.";
      }
    } else {
      json = await browse("q", query);
    }
    const listings = mapEbayItems(json.itemSummaries ?? []);
    return {
      marketplace: "ebay",
      status: c.sandbox ? "demo" : "live",
      sourceLabel,
      lastUpdated: new Date().toISOString(),
      listings,
      total: json.total ?? listings.length,
      ...(c.sandbox
        ? { message: "Sandbox keys return eBay test listings. Use Production keys for real prices." }
        : note
          ? { message: note }
          : {}),
    };
  } catch (e) {
    console.error("eBay search error", e);
    return { marketplace: "ebay", status: "error", sourceLabel, listings: [], total: 0, message: e instanceof Error ? e.message : "eBay search failed." };
  }
}
