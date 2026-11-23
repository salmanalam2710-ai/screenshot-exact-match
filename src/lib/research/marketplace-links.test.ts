import { describe, expect, it } from "vitest";
import { vintedSearchUrl } from "./marketplace-links";

describe("vintedSearchUrl", () => {
  it("opens Vinted UK's catalogue search with the query", () => {
    expect(vintedSearchUrl("ps5 disc")).toBe("https://www.vinted.co.uk/catalog?search_text=ps5+disc");
  });
  it("encodes special characters and trims spaces", () => {
    expect(vintedSearchUrl("  M&S jumper ")).toBe("https://www.vinted.co.uk/catalog?search_text=M%26S+jumper");
  });
});
