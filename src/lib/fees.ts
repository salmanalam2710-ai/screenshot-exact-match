import type { Marketplace } from "@/lib/research/types";

/**
 * Fee assumptions per marketplace. These are NOT verified by Profitly and change often —
 * every preset is editable in the calculator and users should check the marketplace's
 * own fee page for their account type. Replace with a verified, dated source before launch.
 */
export interface FeePreset {
  id: Marketplace | "custom";
  label: string;
  feePercent: number;
  feeFixed: number;
  note: string;
}

export const FEE_PRESETS: Record<FeePreset["id"], FeePreset> = {
  ebay: {
    id: "ebay",
    label: "eBay (private seller)",
    feePercent: 0,
    feeFixed: 0,
    note: "Assumes a UK private seller with no final value fee. Business sellers pay category-based fees — enter your own rate.",
  },
  vinted: {
    id: "vinted",
    label: "Vinted",
    feePercent: 0,
    feeFixed: 0,
    note: "Assumes no seller fee (buyers pay a protection fee). Check Vinted's current terms.",
  },
  depop: {
    id: "depop",
    label: "Depop",
    feePercent: 0,
    feeFixed: 0,
    note: "Assumes no UK selling fee. Payment processing or boosting fees may apply — enter yours.",
  },
  custom: {
    id: "custom",
    label: "Custom fees",
    feePercent: 10,
    feeFixed: 0,
    note: "Enter the percentage and fixed fee that apply to your account.",
  },
};

export const FEE_SOURCE_STATUS = "Unverified assumption — edit to match your account";
