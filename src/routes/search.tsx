import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ScanLine, SearchX } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DemoBadge, EmptyState, MatchBadge } from "@/components/profitly/bits";
import { FacebookLinkCard } from "@/components/profitly/facebook-link-card";
import { LiveEbayPanel } from "@/components/profitly/live-ebay-panel";
import { VintedLinkCard } from "@/components/profitly/vinted-link-card";
import { ProductRow } from "@/components/profitly/product-row";
import { SearchBar } from "@/components/profitly/search-bar";
import { productsQuery, searchQuery } from "@/lib/research";
import { CATEGORIES, type Category } from "@/lib/research/types";
import { looksLikeBarcode } from "@/lib/research/search";
import { actions } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/search")({
  validateSearch: (s: Record<string, unknown>): { q?: string | undefined } => {
    const q = s["q"];
    return { q: typeof q === "string" && q.trim() ? q.trim().slice(0, 120) : undefined };
  },
  head: () => ({
    meta: [
      { title: "Search products — Profitly" },
      { name: "description", content: "Search by product name, brand, model number or barcode to research resale prices." },
      { property: "og:title", content: "Search products — Profitly" },
      { property: "og:description", content: "Search by product name, brand, model number or barcode." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SearchPage,
});

function SearchPage() {
  const { q } = Route.useSearch();
  const [category, setCategory] = useState<Category | "all">("all");
  const results = useQuery({ ...searchQuery(q ?? ""), enabled: !!q });
  const all = useQuery({ ...productsQuery(), enabled: !q });

  useEffect(() => {
    if (q) actions.recordScan();
  }, [q]);

  const list = useMemo(() => {
    if (q) return results.data ?? [];
    return (all.data ?? []).map((product) => ({ product, quality: null, reason: "" }));
  }, [q, results.data, all.data]);

  const filtered = category === "all" ? list : list.filter((m) => m.product.category === category);
  const loading = q ? results.isLoading : all.isLoading;

  return (
    <div className="animate-fade-up space-y-5">
      <SearchBar key={q} initial={q ?? ""} autoFocus={!q} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">{q ? <>Results for “{q}”</> : "Browse products"}</h1>
          <p className="text-xs text-muted-foreground">
            {q ? "Live eBay asking prices and a separate fictional demo catalogue." : "Fictional demo products — search for live eBay asking prices."}
          </p>
        </div>
      </div>

      {q && <LiveEbayPanel query={q} barcode={looksLikeBarcode(q) ? q.replace(/\D/g, "") : undefined} />}

      {q && !looksLikeBarcode(q) && <VintedLinkCard query={q} />}

      {q && !looksLikeBarcode(q) && <FacebookLinkCard query={q} />}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">Demo catalogue</h2>
          <p className="text-xs text-muted-foreground">
            {loading ? "…" : `${filtered.length} demo matches`} · fictional products and prices
          </p>
        </div>
        <DemoBadge label="Demo catalogue" />
      </div>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Filter by category">
        {(["all", ...CATEGORIES] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            aria-pressed={category === c}
            className={cn(
              "h-9 shrink-0 rounded-full border px-4 text-sm font-medium transition-colors",
              category === c ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:text-foreground",
            )}
          >
            {c === "all" ? "All" : c}
          </button>
        ))}
      </div>

      {results.isError && (
        <EmptyState icon={<SearchX />} title="Search failed" body="Something went wrong. Check your connection and try again." action={<Button onClick={() => results.refetch()}>Retry</Button>} />
      )}

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[88px] rounded-xl bg-card" />
          ))}
        </div>
      ) : filtered.length === 0 && !results.isError ? (
        <EmptyState
          icon={<SearchX />}
          title="No matching products"
          body={
            q && looksLikeBarcode(q)
              ? "That barcode isn't in the demo catalogue — check the live eBay results above, or search by brand and model."
              : "Try fewer words, the brand on its own, or the model number from the label."
          }
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button asChild variant="secondary">
                <Link to="/search" search={{ q: undefined }}>Browse all</Link>
              </Button>
              <Button asChild>
                <Link to="/scan"><ScanLine /> Scan instead</Link>
              </Button>
            </div>
          }
        />
      ) : (
        <ul className="space-y-2">
          {filtered.map((m) => (
            <li key={m.product.id}>
              <ProductRow
                product={m.product}
                match={m.quality ?? undefined}
                meta={
                  <>
                    {m.quality && <MatchBadge quality={m.quality} />}
                    <span className="text-[11px] text-muted-foreground">{m.product.category}</span>
                    {m.reason && <span className="text-[11px] text-muted-foreground">· {m.reason}</span>}
                  </>
                }
              />
            </li>
          ))}
        </ul>
      )}
      {q && filtered.some((m) => m.quality === "possible") && (
        <p className="text-xs text-muted-foreground">
          “Possible” matches share some words but may be a different model, size or version — check before relying on the prices.
        </p>
      )}
    </div>
  );
}
