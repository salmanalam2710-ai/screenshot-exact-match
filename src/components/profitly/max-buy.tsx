import { Target } from "lucide-react";
import type { CalculatorApi } from "@/hooks/use-calculator";
import { formatGBP } from "@/lib/format";
import { sellingFees } from "@/lib/profit";
import { cn } from "@/lib/utils";
import { MoneyField } from "./money-field";

export function MaxBuyPanel({ calc, compact }: { calc: CalculatorApi; compact?: boolean }) {
  const n = calc.numbers;
  const fees = sellingFees(n.sellingPrice, n);
  const max = calc.maxBuy;
  const hasSell = n.sellingPrice > 0;
  const impossible = hasSell && max <= 0;

  const unknowns: string[] = [];
  if (n.sellerPostage === 0 && n.buyerPostage === 0) unknowns.push("postage");
  if (n.feePercent === 0 && n.feeFixed === 0) unknowns.push("selling fees");
  if (n.preparation === 0) unknowns.push("cleaning or repair");

  return (
    <div className="card-surface overflow-hidden">
      <div className="flex items-center gap-2 border-b border-border px-5 py-3.5">
        <Target className="size-4 text-primary" />
        <h3 className="text-sm font-semibold">Maximum buy price</h3>
      </div>
      <div className="space-y-4 p-5">
        <div className="grid grid-cols-2 gap-3">
          <MoneyField label="Expected selling price" value={calc.fields.sellingPrice} onChange={(v) => calc.set("sellingPrice", v)} />
          <MoneyField label="Target net profit" value={calc.fields.targetProfit} onChange={(v) => calc.set("targetProfit", v)} />
        </div>

        <div className={cn("rounded-xl p-4", impossible ? "bg-loss-soft" : "bg-profit-soft")} aria-live="polite">
          <p className="text-xs font-medium text-muted-foreground">Pay no more than</p>
          <p className={cn("tabular mt-1 font-display text-4xl font-bold", impossible ? "text-loss" : "text-profit")}>
            {!hasSell ? "—" : impossible ? "£0.00" : formatGBP(max)}
          </p>
          {impossible && (
            <p className="mt-1 text-sm text-loss">
              No purchase price reaches a {formatGBP(n.targetProfit)} profit at this selling price.
            </p>
          )}
        </div>

        {!compact && (
          <div className="space-y-1.5 text-[13px] text-muted-foreground">
            <p className="font-medium text-foreground">How it's worked out</p>
            <p className="tabular font-mono leading-relaxed">
              {formatGBP(n.sellingPrice)}
              {n.buyerPostage > 0 && ` + ${formatGBP(n.buyerPostage)} buyer postage`} − {formatGBP(fees)} fees −{" "}
              {formatGBP(n.sellerPostage + n.packaging + n.preparation + n.other)} costs − {formatGBP(n.targetProfit)} target
            </p>
            {unknowns.length > 0 && (
              <p className="text-demo">
                Not included yet: {unknowns.join(", ")}. If these apply, your real max buy price is lower.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
