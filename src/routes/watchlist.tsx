import { createFileRoute, Link } from "@tanstack/react-router";
import { BellOff, Heart, Pencil, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { DemoBadge, EmptyState, Money, PageHeader, ProductThumb } from "@/components/profitly/bits";
import { MoneyField } from "@/components/profitly/money-field";
import { quickProfit } from "@/lib/estimates";
import { formatDate, parseAmount } from "@/lib/format";
import { FREE_WATCHLIST_LIMIT } from "@/lib/plans";
import { DEMO_PRODUCTS } from "@/lib/research/demo-data";
import { CATEGORIES, MARKETPLACE_LABEL, type Category } from "@/lib/research/types";
import { actions, useAppState, type WatchItem } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/watchlist")({
  head: () => ({
    meta: [
      { title: "Watchlist — Profitly" },
      { name: "description", content: "Products you're tracking, with target buy prices and estimated profit." },
      { property: "og:title", content: "Watchlist — Profitly" },
      { property: "og:description", content: "Track products with target buy prices and estimated profit." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: WatchlistPage,
});

type Sort = "profit" | "recent";

function WatchlistPage() {
  const watchlist = useAppState((s) => s.watchlist);
  const defaults = useAppState((s) => s.defaults);
  const [sort, setSort] = useState<Sort>("profit");
  const [category, setCategory] = useState<Category | "all">("all");
  const [editing, setEditing] = useState<WatchItem | null>(null);

  const rows = useMemo(() => {
    const list = watchlist
      .map((w) => {
        const product = DEMO_PRODUCTS.find((p) => p.id === w.productId);
        if (!product) return null;
        const net = quickProfit(w.targetBuyPrice, w.expectedSellPrice, w.marketplace, defaults).netProfit;
        return { w, product, net };
      })
      .filter((r): r is NonNullable<typeof r> => r !== null)
      .filter((r) => category === "all" || r.product.category === category);
    return sort === "profit" ? list.sort((a, b) => b.net - a.net) : list.sort((a, b) => b.w.addedAt.localeCompare(a.w.addedAt));
  }, [watchlist, defaults, sort, category]);

  return (
    <div className="animate-fade-up space-y-5">
      <PageHeader
        title="Watchlist"
        description={`${watchlist.length} of ${FREE_WATCHLIST_LIMIT} items on the Free plan. Profit is estimated at your target buy price.`}
      />

      {watchlist.length === 0 ? (
        <EmptyState
          icon={<Heart />}
          title="Nothing saved yet"
          body="Open any product and tap “Add to watchlist” to track its target buy price and estimated profit."
          action={
            <Button asChild>
              <Link to="/search" search={{ q: undefined }}>Find products</Link>
            </Button>
          }
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="wl-sort">Sort</label>
            <select
              id="wl-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
            >
              <option value="profit">Highest estimated profit</option>
              <option value="recent">Recently added</option>
            </select>
            <label className="sr-only" htmlFor="wl-cat">Category</label>
            <select
              id="wl-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as Category | "all")}
              className="h-9 rounded-lg border border-border bg-surface px-3 text-sm text-foreground"
            >
              <option value="all">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {rows.length === 0 ? (
            <p className="card-surface p-5 text-sm text-muted-foreground">No watchlist items in {category}.</p>
          ) : (
            <ul className="space-y-2">
              {rows.map(({ w, product, net }) => (
                <li key={w.productId} className="card-surface p-3">
                  <div className="flex gap-3">
                    <Link to="/product/$id" params={{ id: product.id }} className="shrink-0">
                      <ProductThumb product={product} className="size-16" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link to="/product/$id" params={{ id: product.id }} className="block truncate font-medium hover:text-primary">
                        {product.name}
                      </Link>
                      <p className="truncate text-xs text-muted-foreground">
                        {product.category} · {MARKETPLACE_LABEL[w.marketplace]} · added {formatDate(w.addedAt, true)}
                      </p>
                      <dl className="mt-2 grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <dt className="text-muted-foreground">Target buy</dt>
                          <dd><Money value={w.targetBuyPrice} className="text-sm" /></dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Sell est.</dt>
                          <dd><Money value={w.expectedSellPrice} className="text-sm" /></dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Net est.</dt>
                          <dd><Money value={net} toned signed className="text-sm font-semibold" /></dd>
                        </div>
                      </dl>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5">
                    <p className="text-[11px] text-muted-foreground">Last updated: no live data yet</p>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" onClick={() => setEditing(w)} aria-label={`Edit prices for ${product.name}`}>
                        <Pencil /> Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-loss hover:bg-loss-soft hover:text-loss"
                        aria-label={`Remove ${product.name}`}
                        onClick={() => {
                          actions.removeFromWatchlist(w.productId);
                          toast("Removed from watchlist", { action: { label: "Undo", onClick: () => actions.addToWatchlist(w) } });
                        }}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <section className="card-surface flex items-start gap-3 p-4">
        <BellOff className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold">Price alerts</p>
            <DemoBadge label="Unavailable" />
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Alerts need live marketplace data and a scheduled price check on our servers. Neither is connected yet, so we won't pretend to watch prices for you.
          </p>
        </div>
        <Switch disabled aria-label="Price alerts (unavailable)" />
      </section>

      <EditDialog item={editing} onClose={() => setEditing(null)} />
    </div>
  );
}

function EditDialog({ item, onClose }: { item: WatchItem | null; onClose: () => void }) {
  const [buy, setBuy] = useState("");
  const [sell, setSell] = useState("");
  const product = item ? DEMO_PRODUCTS.find((p) => p.id === item.productId) : null;

  return (
    <Dialog
      open={!!item}
      onOpenChange={(o) => {
        if (!o) onClose();
      }}
    >
      <DialogContent
        className="border-border bg-popover"
        onOpenAutoFocus={() => {
          if (item) {
            setBuy(String(item.targetBuyPrice));
            setSell(String(item.expectedSellPrice));
          }
        }}
      >
        <DialogHeader>
          <DialogTitle>Edit target prices</DialogTitle>
          <DialogDescription>{product?.name}</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3">
          <MoneyField label="Target buy price" value={buy} onChange={setBuy} />
          <MoneyField label="Expected selling price" value={sell} onChange={setSell} />
        </div>
        <DialogFooter className={cn("gap-2")}>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button
            onClick={() => {
              if (!item) return;
              actions.updateWatch(item.productId, { targetBuyPrice: parseAmount(buy), expectedSellPrice: parseAmount(sell) });
              toast.success("Prices updated");
              onClose();
            }}
          >
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
