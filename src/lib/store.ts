import { useSyncExternalStore } from "react";
import type { InventoryItem } from "@/lib/inventory";
import type { Marketplace } from "@/lib/research/types";

/**
 * Device-local persistence for Phase 1 (no accounts yet). Everything lives under one
 * localStorage key so it can be migrated to the cloud database in Phase 2.
 * NOTE: the scan counter here is a UI preview only — it is not an access control.
 */

export interface WatchItem {
  productId: string;
  targetBuyPrice: number;
  expectedSellPrice: number;
  marketplace: Marketplace;
  addedAt: string;
}

export interface CostDefaults {
  sellerPostage: number;
  packaging: number;
  preparation: number;
  other: number;
  targetProfit: number;
}

export interface AppState {
  version: 1;
  watchlist: WatchItem[];
  inventory: InventoryItem[];
  recent: { productId: string; viewedAt: string }[];
  scans: { month: string; count: number };
  defaults: CostDefaults;
}

export const DEFAULT_COSTS: CostDefaults = {
  sellerPostage: 0,
  packaging: 0.5,
  preparation: 0,
  other: 0,
  targetProfit: 10,
};

const KEY = "profitly:v1";

function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}

const initial: AppState = {
  version: 1,
  watchlist: [],
  inventory: [],
  recent: [],
  scans: { month: "", count: 0 },
  defaults: DEFAULT_COSTS,
};

let state: AppState = initial;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState>;
      state = { ...initial, ...parsed, defaults: { ...DEFAULT_COSTS, ...parsed.defaults } };
    }
  } catch {
    state = initial;
  }
}

function persist() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked — keep working in memory.
  }
}

export function setState(updater: (s: AppState) => AppState) {
  load();
  state = updater(state);
  persist();
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      loaded = false;
      load();
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot() {
  load();
  return state;
}

export function useAppState<T>(select: (s: AppState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => select(getSnapshot()),
    () => select(initial),
  );
}

/* ---------- actions ---------- */

export const actions = {
  addToWatchlist(item: Omit<WatchItem, "addedAt">) {
    setState((s) => ({
      ...s,
      watchlist: [
        { ...item, addedAt: new Date().toISOString() },
        ...s.watchlist.filter((w) => w.productId !== item.productId),
      ],
    }));
  },
  updateWatch(productId: string, patch: Partial<WatchItem>) {
    setState((s) => ({
      ...s,
      watchlist: s.watchlist.map((w) => (w.productId === productId ? { ...w, ...patch } : w)),
    }));
  },
  removeFromWatchlist(productId: string) {
    setState((s) => ({ ...s, watchlist: s.watchlist.filter((w) => w.productId !== productId) }));
  },
  recordView(productId: string) {
    setState((s) => ({
      ...s,
      recent: [{ productId, viewedAt: new Date().toISOString() }, ...s.recent.filter((r) => r.productId !== productId)].slice(0, 8),
    }));
  },
  recordScan() {
    setState((s) => {
      const month = currentMonth();
      const count = s.scans.month === month ? s.scans.count + 1 : 1;
      return { ...s, scans: { month, count } };
    });
  },
  upsertInventory(item: InventoryItem) {
    setState((s) => {
      const exists = s.inventory.some((i) => i.id === item.id);
      return {
        ...s,
        inventory: exists ? s.inventory.map((i) => (i.id === item.id ? item : i)) : [item, ...s.inventory],
      };
    });
  },
  removeInventory(id: string) {
    setState((s) => ({ ...s, inventory: s.inventory.filter((i) => i.id !== id) }));
  },
  setDefaults(patch: Partial<CostDefaults>) {
    setState((s) => ({ ...s, defaults: { ...s.defaults, ...patch } }));
  },
  resetAll() {
    setState(() => initial);
  },
};

export function useScansThisMonth() {
  return useAppState((s) => (s.scans.month === currentMonth() ? s.scans.count : 0));
}
