import { useQuery } from "@tanstack/react-query";
import { ExternalLink, MapPin, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatGBP } from "@/lib/format";
import { liveMarketplaceQuery } from "@/lib/research";
import { median, typicalRange } from "@/lib/research/stats";
import { SourceBadge } from "./bits";

export function LiveEbayPanel({ query, barcode }: { query: string; barcode?: string | undefined }) {
  const res = useQuery(liveMarketplaceQuery(query, barcode));

  if (res.isLoading) return <Skeleton className="h-56 rounded-xl bg-card" />;
  const snap = res.data;
  if (res.isError || !snap) {
    return (
      <section className="card-surface p-4 text-sm">
        <p className="font-medium">Couldn't reach eBay</p>
        <Button size="sm" variant="secondary" className="mt-2" onClick={() => res.refetch()}>
          <RefreshCw /> Retry
        </Button>
      </section>
    );
  }

  const prices = snap.listings.map((l) => l.price);
  const range = typicalRange(prices);
  const med = median(prices);
  const lowest = prices.length ? Math.min(...prices) : null;

  return (
    <section className="card-surface p-4" aria-label="Live eBay UK listings">
      <header className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-semibold">eBay UK right now</h2>
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Asking prices · not sold prices</p>
        </div>
        <SourceBadge status={snap.status} />
      </header>

      {snap.listings.length === 0 ? (
        <p className="mt-3 rounded-lg bg-surface p-3 text-sm text-muted-foreground">
          {snap.status === "error" || snap.status === "not_connected" ? snap.message : "No Buy It Now listings found on eBay UK for this search."}
        </p>
      ) : (
        <>
          <dl className="mt-3 grid grid-cols-3 gap-3">
            <div>
              <dt className="text-xs text-muted-foreground">Lowest</dt>
              <dd className="tabular font-mono text-lg font-semibold">{lowest !== null ? formatGBP(lowest) : "—"}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Median</dt>
              <dd className="tabular font-mono text-lg font-semibold">{med !== null ? formatGBP(med) : "—"}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Listings</dt>
              <dd className="tabular font-mono text-lg font-semibold">{(snap.total ?? snap.listings.length).toLocaleString("en-GB")}</dd>
            </div>
            <div className="col-span-3">
              <dt className="text-xs text-muted-foreground">Typical asking range (from {snap.listings.length} checked)</dt>
              <dd className="tabular font-mono text-sm">
                {range ? `${formatGBP(range[0])} – ${formatGBP(range[1])}` : <span className="text-muted-foreground">Not enough listings</span>}
              </dd>
            </div>
          </dl>
          <ul className="mt-3 divide-y divide-border">
            {snap.listings.slice(0, 6).map((l) => (
              <li key={l.id}>
                <a href={l.url} target="_blank" rel="noreferrer noopener" className="flex items-center gap-3 py-2.5 hover:text-primary">
                  {l.image ? (
                    <img src={l.image} alt="" loading="lazy" className="size-12 shrink-0 rounded-md bg-surface object-cover" />
                  ) : (
                    <span className="size-12 shrink-0 rounded-md bg-surface" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm">{l.title}</span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      {l.condition}
                      {l.location && (
                        <>
                          <span aria-hidden>·</span>
                          <MapPin className="size-3" />
                          {l.location}
                        </>
                      )}
                    </span>
                  </span>
                  <span className="tabular shrink-0 font-mono text-sm font-semibold">{formatGBP(l.price)}</span>
                  <ExternalLink className="size-3.5 shrink-0 text-muted-foreground" />
                </a>
              </li>
            ))}
          </ul>
        </>
      )}

      <footer className="mt-3 border-t border-border pt-2.5 text-[11px] leading-relaxed text-muted-foreground">
        {snap.sourceLabel}
        {snap.lastUpdated && <> · checked {formatDate(snap.lastUpdated)}</>}
        {snap.listings.length > 0 && snap.message && <p className="mt-1 text-demo/90">{snap.message}</p>}
      </footer>
    </section>
  );
}
