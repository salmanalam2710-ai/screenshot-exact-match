import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Boxes, Heart, ScanLine, Sparkles } from "lucide-react";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { DemoBadge, Money, ProductThumb, SectionTitle } from "@/components/profitly/bits";
import { PhotoSearchButton } from "@/components/profitly/photo-search";
import { ProductRow } from "@/components/profitly/product-row";
import { SearchBar } from "@/components/profitly/search-bar";
import { UsageMeter } from "@/components/profitly/usage-meter";
import { demoResaleEstimate, quickProfit } from "@/lib/estimates";
import { formatDate } from "@/lib/format";
import { summariseInventory } from "@/lib/inventory";
import { DEMO_PRODUCTS } from "@/lib/research/demo-data";
import { useAppState } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Profitly — Find your next profitable flip" },
      { name: "description", content: "Scan or search a product, compare eBay, Vinted and Depop prices, and see your real profit before you buy." },
      { property: "og:title", content: "Profitly — Find your next profitable flip" },
      { property: "og:description", content: "Scan or search a product, compare marketplace prices and know your numbers before you buy." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const EXAMPLE_IDS = ["pixelbox-classic", "northvale-field-jacket", "aerostride-runner-90", "lumen-s3-booster"];

function Home() {
  const defaults = useAppState((s) => s.defaults);
  const recent = useAppState((s) => s.recent);
  const watchlist = useAppState((s) => s.watchlist);
  const inventory = useAppState((s) => s.inventory);
  const inv = useMemo(() => summariseInventory(inventory), [inventory]);

  const deals = useMemo(
    () =>
      EXAMPLE_IDS.map((id) => {
        const product = DEMO_PRODUCTS.find((p) => p.id === id);
        const est = demoResaleEstimate(id);
        if (!product || !est) return null;
        const r = quickProfit(product.demoSourcePrice, est.price, "ebay", defaults);
        return { product, buy: product.demoSourcePrice, sell: est.price, net: r.netProfit };
      }).filter((d): d is NonNullable<typeof d> => d !== null),
    [defaults],
  );

  const recentProducts = recent
    .map((r) => ({ r, p: DEMO_PRODUCTS.find((p) => p.id === r.productId) }))
    .filter((x): x is { r: (typeof recent)[number]; p: (typeof DEMO_PRODUCTS)[number] } => !!x.p)
    .slice(0, 4);

  return (
    <div className="animate-fade-up space-y-10">
      <section className="grid gap-6 lg:grid-cols-[1fr_300px] lg:items-start">
        <div>
          <p className="text-sm font-medium text-primary">Find it. Flip it. Profit.</p>
          <h1 className="mt-2 max-w-lg text-3xl font-bold leading-tight text-foreground md:text-4xl">
            Find your next profitable flip.
          </h1>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Scan a barcode or search a product to compare prices and see what you'd really make after fees and postage.
          </p>
          <div className="mt-6 space-y-3">
            <Button asChild variant="hero" size="xl" className="w-full sm:w-auto">
              <Link to="/scan">
                <ScanLine /> Scan barcode
              </Link>
            </Button>
            <SearchBar />
            <div className="sm:max-w-xs">
              <PhotoSearchButton />
            </div>
          </div>
        </div>
        <UsageMeter />
      </section>

      <section>
        <SectionTitle
          title="Example deals"
          action={<DemoBadge label="Fictional demo" />}
        />
        <p className="-mt-1 mb-3 text-xs text-muted-foreground">
          Made-up products and prices to show how Profitly works — not real opportunities.
        </p>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {deals.map((d) => (
            <Link
              key={d.product.id}
              to="/product/$id"
              params={{ id: d.product.id }}
              className="card-surface group overflow-hidden transition-colors hover:border-border-strong"
            >
              <ProductThumb product={d.product} className="aspect-square w-full rounded-none border-0 border-b" />
              <div className="p-3">
                <p className="line-clamp-2 min-h-10 text-sm font-medium leading-tight">{d.product.name}</p>
                <dl className="mt-2 space-y-0.5 text-xs">
                  <div className="flex justify-between text-muted-foreground">
                    <dt>Buy</dt>
                    <dd><Money value={d.buy} /></dd>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <dt>Resale est.</dt>
                    <dd><Money value={d.sell} /></dd>
                  </div>
                </dl>
                <p className="mt-2 flex items-baseline justify-between border-t border-border pt-2">
                  <span className="text-xs text-muted-foreground">Net</span>
                  <Money value={d.net} signed toned className="text-base font-semibold" />
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="min-w-0">
          <SectionTitle
            title="Recently viewed"
            action={recentProducts.length > 0 ? <Link to="/search" search={{ q: undefined }} className="text-sm text-primary">Browse</Link> : undefined}
          />
          {recentProducts.length === 0 ? (
            <div className="card-surface p-5 text-sm text-muted-foreground">
              Products you research will appear here.{" "}
              <Link to="/search" search={{ q: undefined }} className="font-medium text-primary">
                Browse demo products
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {recentProducts.map(({ r, p }) => (
                <ProductRow key={p.id} product={p} meta={<span className="text-[11px] text-muted-foreground">Viewed {formatDate(r.viewedAt, true)}</span>} />
              ))}
            </div>
          )}
        </section>

        <section className="min-w-0 space-y-4">
          <SectionTitle title="Your flips" />
          <div className="grid grid-cols-2 gap-3">
            <Link to="/watchlist" className="card-surface p-4 transition-colors hover:border-border-strong">
              <Heart className="size-5 text-primary" />
              <p className="tabular mt-3 font-mono text-2xl font-semibold">{watchlist.length}</p>
              <p className="text-xs text-muted-foreground">Saved to watchlist</p>
            </Link>
            <Link to="/inventory" className="card-surface p-4 transition-colors hover:border-border-strong">
              <Boxes className="size-5 text-primary" />
              <p className="tabular mt-3 font-mono text-2xl font-semibold">{inv.unsoldCount}</p>
              <p className="text-xs text-muted-foreground">Items in stock</p>
            </Link>
          </div>
          <div className="card-surface flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-muted-foreground">Recorded profit</p>
              <Money value={inv.realisedProfit} toned className="text-2xl font-semibold" />
              <p className="mt-0.5 text-[11px] text-muted-foreground">From {inv.soldCount} sold item{inv.soldCount === 1 ? "" : "s"}</p>
            </div>
            <Button asChild variant="secondary" size="sm">
              <Link to="/inventory">
                Inventory <ArrowRight />
              </Link>
            </Button>
          </div>
          {watchlist.length === 0 && (
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <Sparkles className="size-3.5 text-primary" /> Tip: tap the heart on any product to track it here.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
