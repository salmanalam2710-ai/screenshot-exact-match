export type PlanId = "free" | "plus" | "pro";

export interface PlanFeature {
  label: string;
  /** Whether this feature actually works in the current build. */
  status: "available" | "demo" | "coming";
}

export interface Plan {
  id: PlanId;
  name: string;
  monthly: number;
  annual?: number;
  scansPerMonth: number | null;
  scansLabel: string;
  tagline: string;
  features: PlanFeature[];
}

export const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free",
    monthly: 0,
    scansPerMonth: 10,
    scansLabel: "10 research scans / month",
    tagline: "Try Profitly on your next car boot.",
    features: [
      { label: "Basic product search", status: "available" },
      { label: "Marketplace comparisons (fictional demo prices)", status: "demo" },
      { label: "Standard profit calculator", status: "available" },
      { label: "Watchlist (up to 10 items)", status: "available" },
    ],
  },
  {
    id: "plus",
    name: "Profitly Plus",
    monthly: 2.99,
    annual: 29.99,
    scansPerMonth: 300,
    scansLabel: "300 research scans / month",
    tagline: "For regular weekend flippers.",
    features: [
      { label: "Marketplace comparisons (fictional demo prices)", status: "demo" },
      { label: "Completed-sale research where licensed", status: "coming" },
      { label: "Advanced profit calculator", status: "available" },
      { label: "Maximum buy price", status: "available" },
      { label: "Buy / pass decision support", status: "available" },
      { label: "Saved research history", status: "coming" },
      { label: "Expanded watchlist", status: "available" },
    ],
  },
  {
    id: "pro",
    name: "Profitly Pro",
    monthly: 5.99,
    scansPerMonth: null,
    scansLabel: "Higher scan allowance (set once data costs are known)",
    tagline: "For resellers running it like a business.",
    features: [
      { label: "Bulk barcode scanning", status: "coming" },
      { label: "Inventory and sales tracking", status: "available" },
      { label: "Advanced profit and ROI analytics", status: "coming" },
      { label: "Advanced filtering", status: "coming" },
      { label: "Price alerts", status: "coming" },
      { label: "Exportable reports", status: "coming" },
    ],
  },
];

export const FREE_SCAN_LIMIT = 10;
export const FREE_WATCHLIST_LIMIT = 10;
