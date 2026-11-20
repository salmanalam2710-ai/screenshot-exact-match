import { describe, expect, it } from "vitest";
import { DEMO_PRODUCTS } from "./demo-data";
import { looksLikeBarcode, matchProducts, normaliseQuery } from "./search";

describe("product matching", () => {
  it("normalises case, accents and punctuation", () => {
    expect(normaliseQuery("  Velocità   GT!! ")).toBe("velocita gt");
  });

  it("detects barcodes", () => {
    expect(looksLikeBarcode("2001234567893")).toBe(true);
    expect(looksLikeBarcode("WH-500")).toBe(false);
  });

  it("a barcode gives one exact match", () => {
    const r = matchProducts("2001234567893", DEMO_PRODUCTS);
    expect(r).toHaveLength(1);
    expect(r[0]?.quality).toBe("exact");
    expect(r[0]?.product.id).toBe("aerostride-runner-90");
  });

  it("an unknown barcode returns no results", () => {
    expect(matchProducts("5000000000000", DEMO_PRODUCTS)).toHaveLength(0);
  });

  it("model number is an exact match", () => {
    expect(matchProducts("wh500", DEMO_PRODUCTS)[0]?.product.id).toBe("sonique-wh500");
  });

  it("similar names are not treated as the same item", () => {
    const r = matchProducts("sonique headphones", DEMO_PRODUCTS);
    expect(r[0]?.product.id).toBe("sonique-wh500");
    expect(r[0]?.quality).toBe("close");
    const earbuds = r.find((m) => m.product.id === "sonique-eb20");
    expect(earbuds?.quality).toBe("possible");
  });
});
