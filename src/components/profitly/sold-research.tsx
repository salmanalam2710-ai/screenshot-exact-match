import { History, Info } from "lucide-react";
import { formatDate, formatGBP } from "@/lib/format";
import { outlierTest, summariseSold } from "@/lib/research/stats";
import { MARKETPLACE_LABEL, type Condition, type SoldResearch } from "@/lib/research/types";
import { cn } from "@/lib/utils";
import { SourceBadge, Stat } from "./bits";

export function SoldResearchPanel({ data, condition }: { data: SoldResearch; condition: Condition | "all" }) {
  const sales = condition === "all" ? data.sales : data.sales.filter((s) => s.condition === condition);
  const prices = sales.map((s) => s.price);
  const summary = summariseSold(prices);
  const isOutlier = outlierTest(prices);

  return (
    <section className="card-surface p-4 md:p-5" aria-labelledby="sold-title">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="sold-title" className="flex items-center gap-2 font-display text-base font-semibold">
          <History className="size-4 text-primary" /> Completed sales
        </h3>
        <SourceBadge status={data.status} />
      </header>

      {data.status === "not_connected" || data.sales.length === 0 ? (
        <p className="mt-3 flex gap-2 rounded-lg bg-surface p-3 text-sm text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0" />
          {data.message ?? "Completed-sale data is unavailable for this item."}
        </p>
      ) : sales.length === 0 ? (
        <p className="mt-3 rounded-lg bg-surface p-3 text-sm text-muted-foreground">No completed sales in “{condition}”.</p>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-4">
            <Stat label="Median sold">{summary.median !== null ? formatGBP(summary.median) : "—"}</Stat>
            <Stat label="Average sold">{summary.average !== null ? formatGBP(summary.average) : "—"}</Stat>
            <Stat label="Range">
              <span className="text-base">
                {summary.min !== null && summary.max !== null ? `${formatGBP(summary.min, { whole: true })}–${formatGBP(summary.max, { whole: true })}` : "—"}
              </span>
            </Stat>
            <Stat label="Comparable sales" hint={summary.excluded ? `${summary.excluded} outlier excluded` : undefined}>
              {summary.count}
            </Stat>
          </div>

          <ul className="mt-4 divide-y divide-border rounded-lg border border-border">
            {[...sales]
              .sort((a, b) => b.date.localeCompare(a.date))
              .map((s) => {
                const out = isOutlier(s.price);
                return (
                  <li key={s.id} className={cn("flex items-center justify-between gap-3 px-3 py-2.5 text-sm", out && "opacity-60")}>
                    <div className="min-w-0">
                      <p className="truncate">{s.condition}</p>
                      <p className="text-xs text-muted-foreground">
                        {MARKETPLACE_LABEL[s.marketplace]} · {formatDate(s.date, true)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="tabular font-mono">{formatGBP(s.price)}</p>
                      {out && <p className="text-[11px] text-demo">Outlier · excluded</p>}
                    </div>
                  </li>
                );
              })}
          </ul>
        </>
      )}
      <p className="mt-3 text-[11px] text-muted-foreground">
        {data.sourceLabel}
        {data.lastUpdated && <> · snapshot {formatDate(data.lastUpdated)}</>}
      </p>
    </section>
  );
}
