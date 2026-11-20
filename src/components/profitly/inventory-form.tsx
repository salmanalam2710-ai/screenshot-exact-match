import { ImagePlus, X } from "lucide-react";
import { useEffect, useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { parseAmount } from "@/lib/format";
import { INVENTORY_STATUSES, type InventoryItem, type InventoryStatus } from "@/lib/inventory";
import { CATEGORIES, CONDITIONS, MARKETPLACES, MARKETPLACE_LABEL, type Category, type Condition, type Marketplace } from "@/lib/research/types";
import { MoneyField } from "./money-field";
import { cn } from "@/lib/utils";

const today = () => new Date().toISOString().slice(0, 10);

interface FormState {
  name: string;
  image?: string | undefined;
  category: Category;
  condition: Condition;
  marketplace: Marketplace;
  purchaseDate: string;
  purchaseCost: string;
  quantity: string;
  listingPrice: string;
  status: InventoryStatus;
  salePrice: string;
  saleDate: string;
  sellingFees: string;
  postage: string;
  extraExpenses: string;
}

const s = (n?: number) => (n === undefined ? "" : String(n));

function toForm(i?: InventoryItem | null): FormState {
  return {
    name: i?.name ?? "",
    image: i?.image,
    category: i?.category ?? "Clothing",
    condition: i?.condition ?? "Used – Good",
    marketplace: i?.marketplace ?? "vinted",
    purchaseDate: i?.purchaseDate ?? today(),
    purchaseCost: s(i?.purchaseCost),
    quantity: s(i?.quantity ?? 1),
    listingPrice: s(i?.listingPrice),
    status: i?.status ?? "sourced",
    salePrice: s(i?.salePrice),
    saleDate: i?.saleDate ?? "",
    sellingFees: s(i?.sellingFees),
    postage: s(i?.postage),
    extraExpenses: s(i?.extraExpenses),
  };
}

const opt = (v: string) => (v.trim() === "" ? undefined : parseAmount(v));

/** Shrink an uploaded photo to a small JPEG so it fits in device storage. */
async function resizeImage(file: File, max = 240): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const el = new Image();
      el.onload = () => res(el);
      el.onerror = rej;
      el.src = url;
    });
    const scale = Math.min(1, max / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.8);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function InventoryForm({
  open,
  item,
  onClose,
  onSave,
}: {
  open: boolean;
  item: InventoryItem | null;
  onClose: () => void;
  onSave: (item: InventoryItem) => void;
}) {
  const [f, setF] = useState<FormState>(() => toForm(item));
  const [error, setError] = useState<string | null>(null);
  const uid = useId();

  useEffect(() => {
    if (open) {
      setF(toForm(item));
      setError(null);
    }
  }, [open, item]);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setF((p) => ({ ...p, [k]: v }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!f.name.trim()) return setError("Give the item a name.");
    const qty = Math.max(1, Math.floor(Number(f.quantity) || 1));
    if (f.status === "sold" && f.salePrice.trim() === "") return setError("Enter the sale price for a sold item.");
    onSave({
      id: item?.id ?? crypto.randomUUID(),
      createdAt: item?.createdAt ?? new Date().toISOString(),
      isDemo: item?.isDemo,
      name: f.name.trim().slice(0, 120),
      image: f.image,
      category: f.category,
      condition: f.condition,
      marketplace: f.marketplace,
      purchaseDate: f.purchaseDate || today(),
      purchaseCost: parseAmount(f.purchaseCost),
      quantity: qty,
      listingPrice: opt(f.listingPrice),
      status: f.status,
      salePrice: f.status === "sold" ? opt(f.salePrice) : undefined,
      saleDate: f.status === "sold" ? f.saleDate || today() : undefined,
      sellingFees: opt(f.sellingFees),
      postage: opt(f.postage),
      extraExpenses: opt(f.extraExpenses),
    });
  };

  const selectCls = "h-11 w-full rounded-lg border border-input bg-surface px-3 text-sm text-foreground";

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto border-border bg-popover sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{item ? "Edit item" : "Add item"}</DialogTitle>
          <DialogDescription>Profit is only counted once you mark an item sold with its sale price.</DialogDescription>
        </DialogHeader>

        <form id={`${uid}-form`} onSubmit={submit} className="space-y-4">
          <div className="flex gap-3">
            <label className="relative flex size-20 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-border-strong bg-surface text-muted-foreground hover:text-foreground">
              {f.image ? <img src={f.image} alt="" className="size-full object-cover" /> : <ImagePlus className="size-6" />}
              <span className="sr-only">Add photo</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) set("image", await resizeImage(file));
                }}
              />
              {f.image && (
                <button
                  type="button"
                  aria-label="Remove photo"
                  onClick={(e) => {
                    e.preventDefault();
                    set("image", undefined);
                  }}
                  className="absolute right-1 top-1 rounded-full bg-background/80 p-0.5"
                >
                  <X className="size-3" />
                </button>
              )}
            </label>
            <div className="flex flex-1 flex-col gap-1.5">
              <label htmlFor={`${uid}-name`} className="text-xs font-medium text-muted-foreground">Product name</label>
              <input
                id={`${uid}-name`}
                value={f.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="e.g. Waxed field jacket, size M"
                className="h-11 rounded-lg border border-input bg-surface px-3 text-sm outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Category" id={`${uid}-cat`}>
              <select id={`${uid}-cat`} className={selectCls} value={f.category} onChange={(e) => set("category", e.target.value as Category)}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Condition" id={`${uid}-cond`}>
              <select id={`${uid}-cond`} className={selectCls} value={f.condition} onChange={(e) => set("condition", e.target.value as Condition)}>
                {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Purchase date" id={`${uid}-pd`}>
              <input id={`${uid}-pd`} type="date" className={selectCls} value={f.purchaseDate} onChange={(e) => set("purchaseDate", e.target.value)} />
            </Field>
            <Field label="Sell on" id={`${uid}-mk`}>
              <select id={`${uid}-mk`} className={selectCls} value={f.marketplace} onChange={(e) => set("marketplace", e.target.value as Marketplace)}>
                {MARKETPLACES.map((m) => <option key={m} value={m}>{MARKETPLACE_LABEL[m]}</option>)}
              </select>
            </Field>
            <MoneyField label="Cost per item" value={f.purchaseCost} onChange={(v) => set("purchaseCost", v)} />
            <MoneyField label="Quantity" prefix={null} placeholder="1" value={f.quantity} onChange={(v) => set("quantity", v.replace(/\./g, ""))} />
            <MoneyField className="col-span-2" label="Listing price (optional)" value={f.listingPrice} onChange={(v) => set("listingPrice", v)} />
          </div>

          <div>
            <p className="mb-1.5 text-xs font-medium text-muted-foreground">Status</p>
            <div role="radiogroup" aria-label="Status" className="grid grid-cols-4 gap-1 rounded-xl border border-border bg-surface p-1">
              {INVENTORY_STATUSES.map((st) => (
                <button
                  key={st}
                  type="button"
                  role="radio"
                  aria-checked={f.status === st}
                  onClick={() => set("status", st)}
                  className={cn("h-9 rounded-lg text-sm capitalize", f.status === st ? "bg-surface-raised text-foreground" : "text-muted-foreground")}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {f.status === "sold" && (
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-primary/25 bg-profit-soft p-3">
              <MoneyField label="Sale price (total)" value={f.salePrice} onChange={(v) => set("salePrice", v)} />
              <Field label="Sale date" id={`${uid}-sd`}>
                <input id={`${uid}-sd`} type="date" className={selectCls} value={f.saleDate} onChange={(e) => set("saleDate", e.target.value)} />
              </Field>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3">
            <MoneyField label="Selling fees" value={f.sellingFees} onChange={(v) => set("sellingFees", v)} />
            <MoneyField label="Postage" value={f.postage} onChange={(v) => set("postage", v)} />
            <MoneyField label="Other costs" value={f.extraExpenses} onChange={(v) => set("extraExpenses", v)} />
          </div>

          {error && <p role="alert" className="text-sm text-loss">{error}</p>}
        </form>

        <DialogFooter className="gap-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" form={`${uid}-form`}>{item ? "Save changes" : "Add item"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium text-muted-foreground">{label}</label>
      {children}
    </div>
  );
}
