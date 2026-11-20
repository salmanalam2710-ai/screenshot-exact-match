import { useEffect, useMemo, useRef, useState } from "react";
import { FEE_PRESETS, type FeePreset } from "@/lib/fees";
import { parseAmount } from "@/lib/format";
import { calculateProfit, maxBuyPrice, type ProfitInputs } from "@/lib/profit";
import { useAppState, type CostDefaults } from "@/lib/store";

export interface CalcFields {
  purchasePrice: string;
  sellingPrice: string;
  marketplace: FeePreset["id"];
  feePercent: string;
  feeFixed: string;
  sellerPostage: string;
  packaging: string;
  preparation: string;
  other: string;
  buyerPostage: string;
  targetProfit: string;
}

const COST_KEYS = ["sellerPostage", "packaging", "preparation", "other", "targetProfit"] as const;

function str(n: number) {
  return n === 0 ? "" : String(n);
}

function fromDefaults(d: CostDefaults) {
  return Object.fromEntries(COST_KEYS.map((k) => [k, str(d[k])])) as Pick<CalcFields, (typeof COST_KEYS)[number]>;
}

export function useCalculator(init: { purchasePrice?: number | undefined; sellingPrice?: number | undefined; marketplace?: FeePreset["id"] | undefined }) {
  const defaults = useAppState((s) => s.defaults);
  const mk = init.marketplace ?? "ebay";
  const [fields, setFields] = useState<CalcFields>(() => ({
    purchasePrice: init.purchasePrice ? String(init.purchasePrice) : "",
    sellingPrice: init.sellingPrice ? String(init.sellingPrice) : "",
    marketplace: mk,
    feePercent: str(FEE_PRESETS[mk].feePercent),
    feeFixed: str(FEE_PRESETS[mk].feeFixed),
    buyerPostage: "",
    ...fromDefaults(defaults),
  }));
  const touched = useRef(new Set<keyof CalcFields>());

  // Apply saved cost defaults once they load from the device, unless the user already edited them.
  useEffect(() => {
    setFields((f) => {
      const next = { ...f };
      for (const k of COST_KEYS) if (!touched.current.has(k)) next[k] = str(defaults[k]);
      return next;
    });
  }, [defaults]);

  const set = (key: keyof CalcFields, value: string) => {
    touched.current.add(key);
    setFields((f) => ({ ...f, [key]: value }));
  };

  /** Set a suggested value without marking it as user-edited (e.g. from research data). */
  const suggest = (key: "sellingPrice" | "purchasePrice", value: number) => {
    if (touched.current.has(key)) return;
    setFields((f) => ({ ...f, [key]: value > 0 ? String(Math.round(value * 100) / 100) : "" }));
  };

  const setMarketplace = (id: FeePreset["id"]) => {
    const p = FEE_PRESETS[id];
    setFields((f) => ({ ...f, marketplace: id, feePercent: str(p.feePercent), feeFixed: str(p.feeFixed) }));
  };

  const numbers: ProfitInputs & { targetProfit: number } = useMemo(
    () => ({
      purchasePrice: parseAmount(fields.purchasePrice),
      sellingPrice: parseAmount(fields.sellingPrice),
      feePercent: Math.min(parseAmount(fields.feePercent), 100),
      feeFixed: parseAmount(fields.feeFixed),
      sellerPostage: parseAmount(fields.sellerPostage),
      packaging: parseAmount(fields.packaging),
      preparation: parseAmount(fields.preparation),
      other: parseAmount(fields.other),
      buyerPostage: parseAmount(fields.buyerPostage),
      targetProfit: parseAmount(fields.targetProfit),
    }),
    [fields],
  );

  const profit = useMemo(() => calculateProfit(numbers), [numbers]);
  const maxBuy = useMemo(() => maxBuyPrice(numbers), [numbers]);

  return { fields, set, suggest, setMarketplace, numbers, profit, maxBuy };
}

export type CalculatorApi = ReturnType<typeof useCalculator>;
