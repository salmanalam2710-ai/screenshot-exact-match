import { describe, expect, it } from "vitest";
import { median, summariseSold, typicalRange } from "./stats";

describe("research stats", () => {
  it("median of odd and even lists", () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([1, 2, 3, 4])).toBe(2.5);
    expect(median([])).toBeNull();
  });

  it("typical range needs at least 4 prices", () => {
    expect(typicalRange([10, 20, 30])).toBeNull();
    expect(typicalRange([10, 20, 30, 40, 50])).toEqual([20, 40]);
  });

  it("excludes an outlier sold price from the summary", () => {
    const s = summariseSold([40, 42, 44, 45, 46, 48, 150]);
    expect(s.excluded).toBe(1);
    expect(s.max).toBe(48);
    expect(s.median).toBe(44.5);
  });
});
