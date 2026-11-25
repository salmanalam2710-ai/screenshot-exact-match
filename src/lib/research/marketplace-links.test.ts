import { describe, expect, it } from "vitest";
import { facebookMarketplaceSearchUrl, vintedSearchUrl } from "./marketplace-links";

describe("vintedSearchUrl", () => {
  it("opens Vinted UK's catalogue search with the query", () => {
    expect(vintedSearchUrl("ps5 disc")).toBe("https://www.vinted.co.uk/catalog?search_text=ps5+disc");
  });
  it("encodes special characters and trims spaces", () => {
    expect(vintedSearchUrl("  M&S jumper ")).toBe("https://www.vinted.co.uk/catalog?search_text=M%26S+jumper");
  });
});

describe("facebookMarketplaceSearchUrl", () => {
  it("opens Facebook Marketplace search with the phrase passed through", () => {
    expect(facebookMarketplaceSearchUrl("ps5 disc")).toBe(
      "https://www.facebook.com/marketplace/search/?query=ps5+disc",
    );
  });
  it("encodes special characters and trims spaces", () => {
    expect(facebookMarketplaceSearchUrl("  M&S jumper ")).toBe(
      "https://www.facebook.com/marketplace/search/?query=M%26S+jumper",
    );
  });
  it("falls back to Marketplace home when the phrase is missing", () => {
    expect(facebookMarketplaceSearchUrl("   ")).toBe("https://www.facebook.com/marketplace/");
  });
});
