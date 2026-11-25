/** Link-outs to marketplace search pages. Opens the marketplace's own site; no data is fetched or copied. */
export function vintedSearchUrl(query: string): string {
  const params = new URLSearchParams({ search_text: query.trim() });
  return `https://www.vinted.co.uk/catalog?${params.toString()}`;
}

/**
 * Facebook Marketplace search link. Facebook gives apps no listings feed, so this opens the
 * search on Facebook's own site instead of showing listings or prices here.
 * A blank phrase falls back to Marketplace's home page so the link is never broken.
 */
export function facebookMarketplaceSearchUrl(query: string): string {
  const q = query.trim();
  if (!q) return "https://www.facebook.com/marketplace/";
  const params = new URLSearchParams({ query: q });
  return `https://www.facebook.com/marketplace/search/?${params.toString()}`;
}
