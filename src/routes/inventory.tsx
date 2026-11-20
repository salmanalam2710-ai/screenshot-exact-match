import { createFileRoute } from "@tanstack/react-router";
import { Boxes, FlaskConical, Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DemoBadge, EmptyState, Money, PageHeader, ProductThumb, Stat } from "@/components/profitly/bits";
import { InventoryForm } from "@/components/profitly/inventory-form";
import { formatDate, formatGBP, formatPercent } from "@/lib/format";
import { estimatedProfit, itemCost, realisedProfit, summariseInventory, type InventoryItem, type InventoryStatus } from "@/lib/inventory";
import { MARKETPLACE_LABEL } from "@/lib/research/types";
import { actions, useAppState } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/inventory")({
  head: () => ({
    meta: [
      { title: "Inventory and sales — Profitly" },
      { name: "description", content: "Track stock you've bought, what's listed and sold, and your realised profit." },
      { property: "og:title", content: "Inventory and sales — Profitly" },
      { property: "og:description", content: "Track stock, sales and realised profit." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: InventoryPage,
});

const STATUS_VARIANT: Record<InventoryStatus, "muted" | "info" | "profit" | "loss"> = {
  sourced: "muted",
  listed: "info",
  sold: "profit",
  returned: "loss",
};

function demoItems(): InventoryItem[] {
  const now = new Date().toISOString();
  const base = { createdAt: now, isDemo: true, quantity: 1 } as const;
  return [
    { ...base, id: crypto.randomUUID(), name: "Demo: Waxed field jacket (M)", category: "Clothing", condition: "Used – Good", marketplace: "vinted", purchaseDate: "2026-10-28", purchaseCost: 15, status: "sold", salePrice: 62, saleDate: "2026-11-09", postage: 0, sellingFees: 0, extraExpenses: 2 },
    { ...base, id: crypto.randomUUID(), name: "Demo: Retro handheld console", category: "Electronics", condition: "Used – Excellent", marketplace: "ebay", purchaseDate: "2026-11-02", purchaseCost: 22, status: "listed", listingPrice: 79, postage: 3.5 },
    { ...base, id: crypto.randomUUID(), name: "Demo: Denim trucker jacket (L)", category: "Clothing", condition: "Used – Good", marketplace: "depop", purchaseDate: "2026-11-12", purchaseCost: 5, status: "sourced" },
  ];
}

function InventoryPage() {
  const items = useAppState((s) => s.inventory);
  const summary = useMemo(() => summariseInventory(items), [items]);
  const [filter, setFilter] = useState<InventoryStatus | "all">("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);

  const visible = filter === "all" ? items : items.filter((i) => i.status === filter);
  const hasDemo = items.some((i) => i.isDemo);

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        title="Inventory"
        description="Realised profit only counts recorded sales. Estimates for unsold stock are shown separately."
        action={
          <Button onClick={openNew}>
            <Plus /> Add item
          </Button>
        }
      />

      <section aria-label="Summary" className="grid grid-cols-2 gap-2 md:grid-cols-4">
        <Stat label="Invested in stock">{formatGBP(summary.invested)}</Stat>
        <Stat label="Unsold stock (cost)" hint={`${summary.unsoldCount} item${summary.unsoldCount === 1 ? "" : "s"}`}>
          {formatGBP(summary.unsoldValue)}
        </Stat>
        <Stat label="Sales revenue">{formatGBP(summary.revenue)}</Stat>
        <Stat label="Realised net profit" hint={`${summary.soldCount} sold`}>
          <Money value={summary.realisedProfit} toned />
        </Stat>
        <Stat label="Avg profit per sale">{summary.averageProfitPerSold === null ? "—" : formatGBP(summary.averageProfitPerSold)}</Stat>
        <Stat label="Sell-through rate" hint={summary.sellThroughRate === null ? "Needs 5+ items" : undefined}>
          {formatPercent(summary.sellThroughRate)}
        </Stat>
        <div className="col-span-2 rounded-xl border border-dashed border-border-strong p-3.5">
          <p className="text-xs font-medium text-muted-foreground">Estimated profit on unsold stock</p>
          <p className="mt-1 text-lg font-semibold">
            <Money value={summary.estimatedUnsoldProfit} toned />
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">Estimate from listing prices — not earned until sold.</p>
        </div>
      </section>

      {items.length === 0 ? (
        <EmptyState
          icon={<Boxes />}
          title="No stock recorded yet"
          body="Add items as you buy them, then mark them listed and sold to track real profit."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button onClick={openNew}><Plus /> Add first item</Button>
              <Button
                variant="secondary"
                onClick={() => {
                  demoItems().forEach((i) => actions.upsertInventory(i));
                  toast("Added 3 demo items", { description: "They're labelled Demo — delete them any time." });
                }}
              >
                <FlaskConical /> Try with demo items
              </Button>
            </div>
          }
        />
      ) : (
        <>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4" role="group" aria-label="Filter by status">
            {(["all", "sourced", "listed", "sold", "returned"] as const).map((st) => (
              <button
                key={st}
                type="button"
                aria-pressed={filter === st}
                onClick={() => setFilter(st)}
                className={cn(
                  "h-9 shrink-0 rounded-full border px-4 text-sm capitalize transition-colors",
                  filter === st ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:text-foreground",
                )}
              >
                {st} {st === "all" ? `(${items.length})` : `(${items.filter((i) => i.status === st).length})`}
              </button>
            ))}
          </div>
          {hasDemo && <DemoBadge label="Includes demo items" />}

          <ul className="space-y-2">
            {visible.map((i) => {
              const realised = realisedProfit(i);
              const est = estimatedProfit(i);
              return (
                <li key={i.id} className="card-surface p-3">
                  <div className="flex gap-3">
                    <ProductThumb image={i.image} category={i.category} className="size-14" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate font-medium">{i.name}</p>
                        <Badge variant={STATUS_VARIANT[i.status]} className="shrink-0 capitalize">{i.status}</Badge>
                      </div>
                      <p className="truncate text-xs text-muted-foreground">
                        {i.condition} · {MARKETPLACE_LABEL[i.marketplace]} · bought {formatDate(i.purchaseDate, true)}
                        {i.quantity > 1 && ` · ×${i.quantity}`}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                        <span className="text-muted-foreground">Cost <Money value={itemCost(i)} className="text-foreground" /></span>
                        {i.listingPrice !== undefined && i.status !== "sold" && (
                          <span className="text-muted-foreground">Listed <Money value={i.listingPrice} className="text-foreground" /></span>
                        )}
                        {i.status === "sold" && i.salePrice !== undefined && (
                          <span className="text-muted-foreground">Sold <Money value={i.salePrice} className="text-foreground" />{i.saleDate && ` · ${formatDate(i.saleDate, true)}`}</span>
                        )}
                        {realised !== null && (
                          <span className="text-muted-foreground">Profit <Money value={realised} toned signed className="font-semibold" /></span>
                        )}
                        {est !== null && (
                          <span className="text-muted-foreground">Est. <Money value={est} signed className="text-muted-foreground" /></span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 flex justify-end gap-1 border-t border-border pt-2">
                    <Button size="sm" variant="ghost" onClick={() => { setEditing(i); setFormOpen(true); }}>
                      <Pencil /> Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-loss hover:bg-loss-soft hover:text-loss"
                      aria-label={`Delete ${i.name}`}
                      onClick={() => {
                        actions.removeInventory(i.id);
                        toast("Item deleted", { action: { label: "Undo", onClick: () => actions.upsertInventory(i) } });
                      }}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <InventoryForm
        open={formOpen}
        item={editing}
        onClose={() => setFormOpen(false)}
        onSave={(item) => {
          actions.upsertInventory(item);
          setFormOpen(false);
          toast.success(editing ? "Item updated" : "Item added");
        }}
      />
    </div>
  );
}
