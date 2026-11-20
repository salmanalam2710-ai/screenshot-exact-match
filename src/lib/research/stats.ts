export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? (s[mid] as number) : ((s[mid - 1] as number) + (s[mid] as number)) / 2;
}

export function mean(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function quantile(sorted: number[], q: number): number {
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  const a = sorted[lo] as number;
  const b = sorted[hi] as number;
  return a + (b - a) * (pos - lo);
}

/** Typical range (25th–75th percentile). Needs at least 4 values to be meaningful. */
export function typicalRange(values: number[]): [number, number] | null {
  if (values.length < 4) return null;
  const s = [...values].sort((a, b) => a - b);
  return [quantile(s, 0.25), quantile(s, 0.75)];
}

/** Tukey fences (1.5 × IQR). Returns a predicate; with fewer than 4 values nothing is flagged. */
export function outlierTest(values: number[]): (v: number) => boolean {
  if (values.length < 4) return () => false;
  const s = [...values].sort((a, b) => a - b);
  const q1 = quantile(s, 0.25);
  const q3 = quantile(s, 0.75);
  const iqr = q3 - q1;
  const lo = q1 - 1.5 * iqr;
  const hi = q3 + 1.5 * iqr;
  return (v) => v < lo || v > hi;
}

export interface SoldSummary {
  count: number;
  excluded: number;
  median: number | null;
  average: number | null;
  min: number | null;
  max: number | null;
}

/** Summarise sold prices with outliers excluded. */
export function summariseSold(prices: number[]): SoldSummary {
  const isOutlier = outlierTest(prices);
  const kept = prices.filter((p) => !isOutlier(p));
  return {
    count: kept.length,
    excluded: prices.length - kept.length,
    median: median(kept),
    average: mean(kept),
    min: kept.length ? Math.min(...kept) : null,
    max: kept.length ? Math.max(...kept) : null,
  };
}
