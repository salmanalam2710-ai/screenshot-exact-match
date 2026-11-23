/** Link-outs to marketplace search pages. Opens the marketplace's own site; no data is fetched or copied. */
export function vintedSearchUrl(query: string): string {
  const params = new URLSearchParams({ search_text: query.trim() });
  return `https://www.vinted.co.uk/catalog?${params.toString()}`;
}
