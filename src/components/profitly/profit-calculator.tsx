import { AlertTriangle, Info, Minus, TrendingDown, TrendingUp } from "lucide-react";
import type { CalculatorApi } from "@/hooks/use-calculator";
import { FEE_PRESETS, FEE_SOURCE_STATUS, type FeePreset } from "@/lib/fees";
import { formatGBP, formatPercent } from "@/lib/format";
import { profitTone } from "@/lib/profit";
import { cn } from "@/lib/utils";
import { Money } from "./bits";
import { MoneyField } from "./money-field";

const MK_OPTIONS: FeePreset["id"][] = ["ebay", "vinted", "depop", "custom"];
const MK_SHORT: Record<FeePreset["id"], string> = { ebay: "eBay", vinted: "Vinted", depop: "Depop", custom: "Custom" };

export function MarketplacePicker({ calc }: { calc: CalculatorApi }) {
  return (
    <div role="radiogroup" aria-label="Marketplace" className="grid grid-cols-4 gap-1 rounded-xl border border-border bg-surface p-1">
      {MK_OPTIONS.map((id) => {
        const active = calc.fields.marketplace === id;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => calc.setMarketplace(id)}
            className={cn(
              "h-9 rounded-lg text-sm font-medium transition-colors",
              active ? "bg-surface-raised text-foreground shadow-card" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {MK_SHORT[id]}
          </button>
        );
      })}
    </div>
  );
}

export function FeeFields({ calc }: { calc: CalculatorApi }) {
  const preset = FEE_PRESETS[calc.fields.marketplace];
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <MoneyField label="Selling fee" prefix={null} suffix="%" placeholder="0" value={calc.fields.feePercent} onChange={(v) => calc.set("feePercent", v)} />
        <MoneyField label="Fixed fee per sale" value={calc.fields.feeFixed} onChange={(v) => calc.set("feeFixed", v)} />
      </div>
      <p className="flex gap-2 rounded-lg border border-demo/25 bg-demo-soft px-3 py-2 text-[12px] leading-relaxed text-demo">
        <Info className="mt-0.5 size-3.5 shrink-0" />
        <span>
          <strong className="font-semibold">{FEE_SOURCE_STATUS}.</strong> {preset.note}
        </span>
      </p>
    </div>
  );
}

export function CostFields({ calc, showBuyerPostage = true }: { calc: CalculatorApi; showBuyerPostage?: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <MoneyField label="Postage you pay" value={calc.fields.sellerPostage} onChange={(v) => calc.set("sellerPostage", v)} />
      <MoneyField label="Packaging" value={calc.fields.packaging} onChange={(v) => calc.set("packaging", v)} />
      <MoneyField label="Cleaning / repair" value={calc.fields.preparation} onChange={(v) => calc.set("preparation", v)} />
      <MoneyField label="Other expenses" value={calc.fields.other} onChange={(v) => calc.set("other", v)} />
      {showBuyerPostage && (
        <MoneyField
          className="col-span-2"
          label="Postage paid by buyer (optional)"
          hint="Only if the buyer pays postage to you, e.g. on eBay. Counted as income."
          value={calc.fields.buyerPostage}
          onChange={(v) => calc.set("buyerPostage", v)}
        />
      )}
    </div>
  );
}

export function ProfitResults({ calc }: { calc: CalculatorApi }) {
  const { profit, numbers } = calc;
  const tone = profitTone(profit.netProfit);
  const hasInputs = numbers.sellingPrice > 0;
  const ToneIcon = tone === "positive" ? TrendingUp : tone === "negative" ? TrendingDown : Minus;

  return (
    <div className="card-surface overflow-hidden" aria-live="polite">
      <div
        className={cn(
          "border-b border-border p-5",
          tone === "positive" && hasInputs && "bg-profit-soft",
          tone === "negative" && "bg-loss-soft",
        )}
      >
        <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <ToneIcon className={cn("size-3.5", tone === "positive" && "text-profit", tone === "negative" && "text-loss")} />
          Estimated net profit
        </p>
        <p className="mt-1 font-display text-4xl font-bold">
          <Money value={hasInputs ? profit.netProfit : 0} toned={hasInputs} signed className="font-display" />
        </p>
        {tone === "negative" && (
          <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-loss">
            <AlertTriangle className="size-4" /> You would lose money at this price.
          </p>
        )}
        {!hasInputs && <p className="mt-2 text-sm text-muted-foreground">Enter a selling price to see your numbers.</p>}
      </div>

      <dl className="grid grid-cols-2 divide-x divide-border border-b border-border">
        <div className="p-4">
          <dt className="text-xs text-muted-foreground">ROI</dt>
          <dd className="tabular mt-0.5 font-mono text-lg font-semibold">{hasInputs ? formatPercent(profit.roi) : "—"}</dd>
        </div>
        <div className="p-4">
          <dt className="text-xs text-muted-foreground">Profit margin</dt>
          <dd className="tabular mt-0.5 font-mono text-lg font-semibold">{hasInputs ? formatPercent(profit.margin) : "—"}</dd>
        </div>
      </dl>

      <dl className="space-y-2 p-5 text-sm">
        <Row label="Selling price" value={numbers.sellingPrice} />
        {numbers.buyerPostage > 0 && <Row label="Postage paid by buyer" value={numbers.buyerPostage} />}
        <Row label="Purchase price" value={-numbers.purchasePrice} />
        <Row label="Selling fees" value={-profit.sellingFees} />
        <Row label="Postage you pay" value={-numbers.sellerPostage} />
        <Row label="Packaging" value={-numbers.packaging} />
        <Row label="Cleaning / repair" value={-numbers.preparation} />
        <Row label="Other expenses" value={-numbers.other} />
        <div className="my-2 h-px bg-border" />
        <div className="flex justify-between font-medium">
          <dt>Total expenses</dt>
          <dd className="tabular font-mono">{formatGBP(profit.totalCosts)}</dd>
        </div>
        <div className="flex justify-between font-medium">
          <dt>Break-even selling price</dt>
          <dd className="tabular font-mono">
            {profit.breakEvenSellingPrice === null ? "—" : formatGBP(profit.breakEvenSellingPrice)}
          </dd>
        </div>
      </dl>
    </div>
  );
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between text-muted-foreground">
      <dt>{label}</dt>
      <dd className={cn("tabular font-mono", value > 0 ? "text-foreground" : "")}>
        {value < 0 ? `−${formatGBP(-value)}` : formatGBP(value)}
      </dd>
    </div>
  );
}

export function ProfitCalculatorInputs({ calc }: { calc: CalculatorApi }) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <MoneyField size="lg" label="Purchase price" value={calc.fields.purchasePrice} onChange={(v) => calc.set("purchasePrice", v)} />
        <MoneyField size="lg" label="Expected selling price" value={calc.fields.sellingPrice} onChange={(v) => calc.set("sellingPrice", v)} />
      </div>
      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">Selling on</p>
        <MarketplacePicker calc={calc} />
      </div>
      <FeeFields calc={calc} />
      <CostFields calc={calc} />
    </div>
  );
}
