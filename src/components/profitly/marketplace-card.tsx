import { ExternalLink, MapPin, PlugZap } from "lucide-react";
import { formatDate, formatGBP } from "@/lib/format";
import { MARKETPLACE_LABEL, type Condition, type MarketplaceSnapshot } from "@/lib/research/types";
import { median, typicalRange } from "@/lib/research/stats";
import { SourceBadge } from "./bits";

export function MarketplaceCard({ snapshot, condition }: { snapshot: MarketplaceSnapshot; condition: Condition | "all" }) {
  const listings = condition === "all" ? snapshot.listings : snapshot.listings.filter((l) => l.condition === condition);
  const prices = listings.map((l) => l.price);
  const lowest = listings.length ? listings.reduce((a, b) => (b.price < a.price ? b : a)) : null;
  const range = typicalRange(prices);
  const med = median(prices);

  return (
    <article className="card-surface flex min-w-0 flex-col p-4">
      <header className="flex items-center justify-between gap-2">
        <h3 className="font-display text-base font-semibold">{MARKETPLACE_LABEL[snapshot.marketplace]}</h3>
        <SourceBadge status={snapshot.status} />
      </header>
      <p className="mt-0.5 text-[11px] uppercase tracking-wide text-muted-foreground">Asking prices · not sold prices</p>

      {listings.length === 0 ? (
        <div className="mt-4 flex flex-1 flex-col items-start justify-center rounded-lg bg-surface p-3 text-sm text-muted-foreground">
          {snapshot.status === "not_connected" ? (
            <>
              <PlugZap className="mb-1 size-4" /> Integration not connected
            </>
          ) : (
            <>No comparable listings{condition !== "all" ? ` in "${condition}"` : ""}.</>
          )}
        </div>
      ) : (
        <>
          <dl className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <dt className="text-xs text-muted-foreground">Lowest asking</dt>
              <dd className="tabular font-mono text-xl font-semibold">{lowest ? formatGBP(lowest.price) : "—"}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Listings</dt>
              <dd className="tabular font-mono text-xl font-semibold">{listings.length}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-xs text-muted-foreground">Typical asking range</dt>
              <dd className="tabular font-mono text-sm">
                {range ? `${formatGBP(range[0])} – ${formatGBP(range[1])}` : <span className="text-muted-foreground">Not enough listings</span>}
                {med !== null && range && <span className="text-muted-foreground"> · median {formatGBP(med)}</span>}
              </dd>
            </div>
          </dl>
          {lowest && (
            <div className="mt-3 rounded-lg bg-surface p-2.5 text-xs text-muted-foreground">
              <p className="truncate text-foreground">{lowest.title}</p>
              <p className="mt-0.5 flex items-center gap-1">
                {lowest.condition}
                {lowest.location && (
                  <>
                    <span aria-hidden>·</span>
                    <MapPin className="size-3" />
                    {lowest.location}
                  </>
                )}
              </p>
              {lowest.url ? (
                <a href={lowest.url} target="_blank" rel="noreferrer noopener" className="mt-1 inline-flex items-center gap-1 text-primary">
                  View listing <ExternalLink className="size-3" />
                </a>
              ) : (
                <p className="mt-1 text-muted-foreground/70">No listing link (demo)</p>
              )}
            </div>
          )}
        </>
      )}

      <footer className="mt-3 border-t border-border pt-2.5 text-[11px] leading-relaxed text-muted-foreground">
        {snapshot.sourceLabel}
        {snapshot.lastUpdated && <> · {formatDate(snapshot.lastUpdated)}</>}
        {snapshot.message && <p className="mt-1 text-demo/90">{snapshot.message}</p>}
      </footer>
    </article>
  );
}
