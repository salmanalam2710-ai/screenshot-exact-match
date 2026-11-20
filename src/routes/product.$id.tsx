import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { ArrowLeft, Heart, RefreshCw, SearchX } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DemoBadge, EmptyState, MatchBadge, ProductThumb, SectionTitle } from "@/components/profitly/bits";
import { MarketplaceCard } from "@/components/profitly/marketplace-card";
import { MaxBuyPanel } from "@/components/profitly/max-buy";
import { ProfitCalculatorInputs, ProfitResults } from "@/components/profitly/profit-calculator";
import { RecommendationPanel } from "@/components/profitly/recommendation-panel";
import { SoldResearchPanel } from "@/components/profitly/sold-research";
import { WrongMatchSheet } from "@/components/profitly/wrong-match";
import { useCalculator } from "@/hooks/use-calculator";
import { FREE_WATCHLIST_LIMIT } from "@/lib/plans";
import { recommend } from "@/lib/recommendation";
import { marketplaceQuery, productQuery, soldQuery } from "@/lib/research";
import { median, summariseSold } from "@/lib/research/stats";
import { CONDITIONS, type Condition, type MatchQuality, type Marketplace } from "@/lib/research/types";
import { actions, useAppState } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/product/$id")({
  validateSearch: (s: Record<string, unknown>): { m?: MatchQuality | undefined } => {
    const m = s["m"];
    return { m: m === "exact" || m === "close" || m === "possible" ? m : undefined };
  },
  loader: async ({ context, params }) => {
    const product = await context.queryClient.ensureQueryData(productQuery(params.id));
    if (!product) throw notFound();
    void context.queryClient.prefetchQuery(marketplaceQuery(params.id));
    void context.queryClient.prefetchQuery(soldQuery(params.id));
    return { name: product.name, brand: product.brand };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.name} — resale research | Profitly` : "Product unavailable — Profitly";
    const desc = loaderData
      ? `Compare marketplace prices and calculate profit for ${loaderData.brand} ${loaderData.name}.`
      : "This product could not be found.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        ...(loaderData ? [] : [{ name: "robots", content: "noindex" }]),
      ],
    };
  },
  notFoundComponent: () => (
    <EmptyState
      icon={<SearchX />}
      title="Product not found"
      body="We couldn't find that product. It may have been removed from the demo catalogue."
      action={
        <Button asChild>
          <Link to="/search" search={{ q: undefined }}>Search products</Link>
        </Button>
      }
    />
  ),
  errorComponent: ({ reset }) => {
    const router = useRouter();
    return (
      <EmptyState
        icon={<RefreshCw />}
        title="Couldn't load this product"
        body="Check your connection and try again."
        action={<Button onClick={() => { router.invalidate(); reset(); }}>Try again</Button>}
      />
    );
  },
  component: ProductPage,
});

function ProductPage() {
  const { id } = Route.useParams();
  const { m } = Route.useSearch();
  const { data: product } = useSuspenseQuery(productQuery(id));
  const snapshots = useQuery(marketplaceQuery(id));
  const sold = useQuery(soldQuery(id));
  const [condition, setCondition] = useState<Condition | "all">("all");
  const watch = useAppState((s) => s.watchlist);
  const saved = watch.some((w) => w.productId === id);
  const matchQuality: MatchQuality = m ?? "exact";

  const calc = useCalculator({ purchasePrice: product?.demoSourcePrice, marketplace: "ebay" });

  useEffect(() => {
    actions.recordView(id);
  }, [id]);

  // Evidence filtered by condition
  const evidence = useMemo(() => {
    const listings = (snapshots.data ?? []).flatMap((s) =>
      condition === "all" ? s.listings : s.listings.filter((l) => l.condition === condition),
    );
    const sales = (sold.data?.sales ?? []).filter((s) => condition === "all" || s.condition === condition);
    const soldSummary = summariseSold(sales.map((s) => s.price));
    const askingMedian = median(listings.map((l) => l.price));
    const suggested = soldSummary.count >= 3 && soldSummary.median !== null ? soldSummary.median : askingMedian;
    const basis: "sold" | "asking" | null = soldSummary.count >= 3 ? "sold" : askingMedian !== null ? "asking" : null;
    const newest = [snapshots.data?.[0]?.lastUpdated, sold.data?.lastUpdated].filter(Boolean).sort().at(-1);
    return { listings, soldSummary, suggested, basis, newest };
  }, [snapshots.data, sold.data, condition]);

  useEffect(() => {
    if (evidence.suggested !== null) calc.suggest("sellingPrice", evidence.suggested);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [evidence.suggested]);

  const rec = useMemo(
    () =>
      recommend({
        netProfit: calc.profit.netProfit,
        roi: calc.profit.roi,
        soldCount: evidence.soldSummary.count,
        listingCount: evidence.listings.length,
        matchQuality,
        dataAgeDays: evidence.newest ? (Date.now() - new Date(evidence.newest).getTime()) / 86_400_000 : null,
        isDemoData: !!product?.isDemo,
      }),
    [calc.profit, evidence, matchQuality, product?.isDemo],
  );

  if (!product) return null;

  const toggleWatch = () => {
    if (saved) {
      actions.removeFromWatchlist(id);
      toast("Removed from watchlist");
      return;
    }
    if (watch.length >= FREE_WATCHLIST_LIMIT) {
      toast.error(`Free watchlist is limited to ${FREE_WATCHLIST_LIMIT} items`, {
        description: "Remove an item or see Plus for an expanded watchlist.",
      });
      return;
    }
    const mk: Marketplace = calc.fields.marketplace === "custom" ? "ebay" : calc.fields.marketplace;
    actions.addToWatchlist({
      productId: id,
      targetBuyPrice: calc.maxBuy > 0 ? Math.round(calc.maxBuy * 100) / 100 : calc.numbers.purchasePrice,
      expectedSellPrice: calc.numbers.sellingPrice,
      marketplace: mk,
    });
    toast.success("Saved to watchlist", { description: "Target buy price set from your max buy price." });
  };

  return (
    <div className="animate-fade-up space-y-8">
      <Link to="/search" search={{ q: undefined }} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Back to search
      </Link>

      {/* Summary */}
      <section className="card-surface flex flex-col gap-5 p-4 sm:flex-row md:p-5">
        <ProductThumb product={product} className="aspect-[16/10] w-full sm:aspect-square sm:w-44" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <MatchBadge quality={matchQuality} />
            {product.isDemo && <DemoBadge label="Demo product" />}
          </div>
          <h1 className="mt-2 text-2xl font-bold leading-tight md:text-3xl">{product.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {product.brand} · {product.category}
            {product.variant && <> · {product.variant}</>}
          </p>
          <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs">
            {product.identifiers.map((i) => (
              <div key={i.label} className="flex gap-1.5">
                <dt className="text-muted-foreground">{i.label}</dt>
                <dd className="tabular font-mono">{i.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button onClick={toggleWatch} variant={saved ? "subtle" : "secondary"} aria-pressed={saved}>
              <Heart className={cn(saved && "fill-current")} /> {saved ? "On watchlist" : "Add to watchlist"}
            </Button>
            <WrongMatchSheet product={product} />
          </div>
        </div>
      </section>

      {/* Condition */}
      <section aria-label="Filter by condition">
        <p className="mb-2 text-xs font-medium text-muted-foreground">Compare against condition</p>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {(["all", ...CONDITIONS] as const).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={condition === c}
              onClick={() => setCondition(c)}
              className={cn(
                "h-9 shrink-0 rounded-full border px-3.5 text-sm transition-colors",
                condition === c ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:text-foreground",
              )}
            >
              {c === "all" ? "Any condition" : c}
            </button>
          ))}
        </div>
      </section>

      {/* Marketplaces */}
      <section>
        <SectionTitle title="Marketplace asking prices" />
        {snapshots.isError ? (
          <EmptyState icon={<RefreshCw />} title="Couldn't load marketplace prices" body="Check your connection." action={<Button onClick={() => snapshots.refetch()}>Retry</Button>} />
        ) : (
          <div className="grid gap-3 md:grid-cols-3">
            {snapshots.isLoading || !snapshots.data
              ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-64 rounded-xl bg-card" />)
              : snapshots.data.map((s) => <MarketplaceCard key={s.marketplace} snapshot={s} condition={condition} />)}
          </div>
        )}
      </section>

      {/* Sold */}
      <section>
        {sold.isLoading || !sold.data ? (
          <Skeleton className="h-72 rounded-xl bg-card" />
        ) : (
          <SoldResearchPanel data={sold.data} condition={condition} />
        )}
      </section>

      {/* Calculator */}
      <section>
        <SectionTitle title="Your numbers" />
        {evidence.basis && (
          <p className="-mt-1 mb-4 text-xs text-muted-foreground">
            Selling price pre-filled from the {evidence.basis === "sold" ? "median completed-sale price" : "median asking price (no sold data — likely optimistic)"}. Purchase price is a demo guess — change both.
          </p>
        )}
        <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
          <div className="card-surface min-w-0 p-4 md:p-5">
            <ProfitCalculatorInputs calc={calc} />
          </div>
          <div className="space-y-4 lg:sticky lg:top-6 lg:self-start">
            <ProfitResults calc={calc} />
          </div>
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <MaxBuyPanel calc={calc} />
        <RecommendationPanel rec={rec} />
      </section>
    </div>
  );
}
