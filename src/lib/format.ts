const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
const gbpWhole = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
});

export function formatGBP(value: number, opts?: { whole?: boolean | undefined; signed?: boolean | undefined }) {
  if (!Number.isFinite(value)) return "—";
  const fmt = opts?.whole ? gbpWhole : gbp;
  const s = fmt.format(Math.abs(value) < 0.005 ? 0 : value);
  if (opts?.signed && value > 0.004) return `+${s}`;
  return s;
}

export function formatPercent(value: number | null, digits = 0) {
  if (value === null || !Number.isFinite(value)) return "—";
  return `${value.toFixed(digits)}%`;
}

const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const shortDateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });

export function formatDate(iso: string, short = false) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return (short ? shortDateFmt : dateFmt).format(d);
}

/** Parse a user-typed money/number field. Empty or invalid → 0. Negative values clamp to 0. */
export function parseAmount(raw: string): number {
  const n = Number.parseFloat(raw.replace(/[£,\s]/g, ""));
  if (!Number.isFinite(n) || n < 0) return 0;
  return n;
}
