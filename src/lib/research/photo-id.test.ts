import { describe, expect, it } from "vitest";
import { parseIdentification, validateImageDataUrl } from "./photo-id";

describe("parseIdentification", () => {
  it("keeps a confident identification", () => {
    const r = parseIdentification(JSON.stringify({ identified: true, productName: "Nintendo Switch Lite", brand: "Nintendo", model: "Switch Lite", searchPhrase: "Nintendo Switch Lite", confidence: "high" }));
    expect(r).toMatchObject({ identified: true, brand: "Nintendo", searchPhrase: "Nintendo Switch Lite", confidence: "high" });
  });
  it("treats broken output as not identified with low confidence", () => {
    expect(parseIdentification("not json")).toMatchObject({ identified: false, confidence: "low" });
  });
  it("builds a search phrase from brand and model when missing", () => {
    expect(parseIdentification(JSON.stringify({ identified: true, brand: "Sony", model: "WH-1000XM4", searchPhrase: "", confidence: "weird" })))
      .toMatchObject({ searchPhrase: "Sony WH-1000XM4", confidence: "low" });
  });
});

describe("validateImageDataUrl", () => {
  it("rejects non-image input", () => expect(() => validateImageDataUrl("hello")).toThrow());
  it("rejects oversized photos", () => expect(() => validateImageDataUrl("data:image/jpeg;base64," + "A".repeat(2_000_001))).toThrow());
  it("accepts a JPEG data URL", () => expect(validateImageDataUrl("data:image/jpeg;base64,AAAA")).toBe("data:image/jpeg;base64,AAAA"));
});
