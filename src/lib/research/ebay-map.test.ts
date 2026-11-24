import { describe, expect, it } from "vitest";
import { gtinVariants, mapEbayCondition, mapEbayItems } from "./ebay-map";

describe("mapEbayCondition", () => {
  it("treats 'New with tags' text as NWT", () => expect(mapEbayCondition("1000", "New with tags")).toBe("New with tags"));
  it("maps new ids", () => expect(mapEbayCondition("1500", "New other")).toBe("New"));
  it("maps acceptable to fair", () => expect(mapEbayCondition("6000", "Acceptable")).toBe("Used – Fair"));
  it("excludes for-parts items", () => expect(mapEbayCondition("7000", "For parts or not working")).toBeNull());
});

describe("mapEbayItems", () => {
  const base = { itemId: "v1|1|0", title: "Thing", conditionId: "3000", itemWebUrl: "https://www.ebay.co.uk/itm/1" };
  it("keeps GBP items with a link", () => {
    expect(mapEbayItems([{ ...base, price: { value: "12.50", currency: "GBP" } }])[0]?.price).toBe(12.5);
  });
  it("drops non-GBP prices", () => {
    expect(mapEbayItems([{ ...base, price: { value: "12.50", currency: "USD" } }])).toHaveLength(0);
  });
  it("drops items without a real listing link", () => {
    const { itemWebUrl: _omit, ...noUrl } = base;
    expect(mapEbayItems([{ ...noUrl, price: { value: "5", currency: "GBP" } }])).toHaveLength(0);
  });
});

describe("gtinVariants", () => {
  it("tries the scanned code first, then its UPC-A and GTIN-14 forms", () =>
    expect(gtinVariants("0045496452711")).toEqual(["0045496452711", "045496452711", "00045496452711"]));
  it("adds the EAN-13 form for a 12-digit UPC", () =>
    expect(gtinVariants("045496452711")).toEqual(["045496452711", "0045496452711", "00045496452711"]));
  it("keeps an EAN-8 code as-is first", () => expect(gtinVariants("96385074")[0]).toBe("96385074"));
  it("rejects things that aren't barcodes", () => expect(gtinVariants("WH-500")).toEqual([]));
});
