/**
 * FICTIONAL DEMO DATA — brands, products, barcodes, listings and sales are invented for
 * prototyping. Barcodes use the 200–299 "restricted circulation" EAN prefix so they never
 * collide with real products. Nothing here reflects a real market price.
 */
import trainers from "@/assets/products/trainers-runner.jpg";
import waxed from "@/assets/products/waxed-jacket.jpg";
import headphones from "@/assets/products/headphones.jpg";
import handheld from "@/assets/products/handheld-console.jpg";
import denim from "@/assets/products/denim-jacket.jpg";
import boots from "@/assets/products/hiking-boots.jpg";
import booster from "@/assets/products/card-booster-box.jpg";
import diecast from "@/assets/products/diecast-car.jpg";
import espresso from "@/assets/products/espresso-machine.jpg";
import type { Condition, Listing, Marketplace, Product, SoldComp } from "./types";

export const DEMO_SNAPSHOT_TIME = "2026-11-18T09:00:00.000Z";
export const DEMO_SOURCE_LABEL = "Profitly demo dataset (fictional)";

interface DemoSeed {
  product: Omit<Product, "isDemo" | "identifiers"> & { identifiers?: Product["identifiers"] };
  listings: Partial<Record<Marketplace, number[]>>;
  /** [price, daysAgo, marketplace] */
  sold: [number, number, Marketplace][] | null;
}

const CONDS: Condition[] = ["Used – Excellent", "Used – Good", "New", "Used – Good", "Used – Excellent", "Used – Fair", "New with tags"];
const TOWNS = ["Manchester", "Leeds", "Bristol", "London", "Glasgow", "Birmingham", "Cardiff", "Brighton", "Norwich"];

const seeds: DemoSeed[] = [
  {
    product: {
      id: "aerostride-runner-90",
      name: "Aerostride Runner 90 Trainers",
      brand: "Aerostride",
      model: "AR90-WG",
      category: "Trainers",
      barcode: "2001234567893",
      variant: "UK 9 · White/Grey",
      image: trainers,
      keywords: ["trainers", "sneakers", "running", "air", "white"],
      demoSourcePrice: 12,
    },
    listings: { ebay: [38, 42, 45, 48, 52, 55, 58, 65], vinted: [30, 32, 35, 38, 40], depop: [45, 50, 55] },
    sold: [[44, 3, "ebay"], [46, 5, "ebay"], [47, 6, "vinted"], [49, 9, "ebay"], [50, 12, "ebay"], [52, 14, "depop"], [53, 18, "ebay"], [55, 21, "ebay"], [95, 24, "ebay"]],
  },
  {
    product: {
      id: "northvale-field-jacket",
      name: "Northvale Waxed Field Jacket",
      brand: "Northvale",
      model: "NV-FIELD-02",
      category: "Clothing",
      barcode: "2002345678904",
      variant: "Size M · Olive",
      image: waxed,
      keywords: ["jacket", "wax", "waxed", "coat", "country", "olive"],
      demoSourcePrice: 18,
    },
    listings: { ebay: [65, 70, 75, 80, 85, 95], vinted: [55, 60, 62, 68], depop: [80, 90] },
    sold: [[68, 2, "vinted"], [72, 4, "ebay"], [74, 8, "ebay"], [75, 11, "ebay"], [78, 15, "depop"], [80, 19, "ebay"], [82, 26, "ebay"]],
  },
  {
    product: {
      id: "sonique-wh500",
      name: "Sonique WH-500 Wireless Headphones",
      brand: "Sonique",
      model: "WH-500",
      category: "Electronics",
      barcode: "2003456789015",
      variant: "Matte Black · 2023 model",
      image: headphones,
      keywords: ["headphones", "wireless", "bluetooth", "noise cancelling", "audio"],
      demoSourcePrice: 25,
    },
    listings: { ebay: [55, 58, 60, 62, 65, 69, 75], vinted: [50, 55] },
    sold: [[58, 1, "ebay"], [60, 4, "ebay"], [61, 7, "ebay"], [63, 10, "vinted"], [64, 13, "ebay"], [66, 20, "ebay"], [30, 22, "ebay"]],
  },
  {
    product: {
      id: "sonique-eb20",
      name: "Sonique EB-20 Wireless Earbuds",
      brand: "Sonique",
      model: "EB-20",
      category: "Electronics",
      barcode: "2003456789022",
      variant: "White · charging case",
      keywords: ["earbuds", "wireless", "bluetooth", "audio", "earphones"],
      demoSourcePrice: 14,
    },
    listings: { ebay: [18, 20, 22, 25], vinted: [15, 17] },
    sold: [[19, 3, "ebay"], [20, 6, "ebay"], [21, 9, "vinted"], [22, 13, "ebay"], [24, 17, "ebay"]],
  },
  {
    product: {
      id: "pixelbox-classic",
      name: "Pixelbox Classic Handheld Console",
      brand: "Pixelbox",
      model: "PBX-C1",
      category: "Electronics",
      barcode: "2004567890126",
      variant: "Grey · 2019 revision",
      image: handheld,
      keywords: ["console", "handheld", "gaming", "retro", "games"],
      demoSourcePrice: 20,
    },
    listings: { ebay: [70, 75, 80, 85, 90, 99], vinted: [65, 70], depop: [85] },
    sold: [[78, 2, "ebay"], [80, 3, "ebay"], [82, 6, "ebay"], [84, 8, "vinted"], [86, 11, "ebay"], [88, 15, "ebay"], [90, 19, "depop"], [91, 23, "ebay"]],
  },
  {
    product: {
      id: "holloway-trucker",
      name: "Holloway Vintage Trucker Denim Jacket",
      brand: "Holloway",
      model: "HW-T3",
      category: "Clothing",
      barcode: "2005678901237",
      variant: "Size L · Mid wash",
      image: denim,
      keywords: ["denim", "jacket", "vintage", "trucker", "jean"],
      demoSourcePrice: 6,
    },
    listings: { ebay: [25, 28, 30, 32, 35], vinted: [18, 20, 22, 24, 25, 28], depop: [30, 35, 38, 40] },
    sold: [[26, 2, "vinted"], [27, 5, "vinted"], [28, 7, "depop"], [30, 10, "ebay"], [31, 14, "depop"], [33, 18, "ebay"]],
  },
  {
    product: {
      id: "kestrel-trail-hiker",
      name: "Kestrel Trail Hiker Boots",
      brand: "Kestrel",
      model: "KT-HIKER",
      category: "Trainers",
      barcode: "2006789012348",
      variant: "UK 8 · Brown leather",
      image: boots,
      keywords: ["boots", "hiking", "walking", "leather", "outdoor"],
      demoSourcePrice: 15,
    },
    listings: { ebay: [40, 45], vinted: [35] },
    sold: [[42, 9, "ebay"], [47, 30, "ebay"]],
  },
  {
    product: {
      id: "lumen-s3-booster",
      name: "Lumen TCG Series 3 Booster Box (Sealed)",
      brand: "Lumen Cards",
      model: "LUM-S3-BB",
      category: "Collectibles",
      barcode: "2007890123459",
      variant: "Series 3 · Factory sealed",
      image: booster,
      keywords: ["trading cards", "tcg", "booster", "sealed", "cards", "box"],
      demoSourcePrice: 60,
    },
    listings: { ebay: [85, 88, 90, 92, 95, 99, 110], depop: [95] },
    sold: [[88, 1, "ebay"], [89, 2, "ebay"], [90, 4, "ebay"], [91, 6, "ebay"], [92, 9, "ebay"], [93, 12, "ebay"], [94, 15, "ebay"], [95, 20, "depop"]],
  },
  {
    product: {
      id: "velocita-63gt",
      name: "Velocità 1963 GT 1:18 Die-cast Model",
      brand: "Velocità Models",
      model: "VM-63GT-18",
      category: "Collectibles",
      barcode: "2008901234560",
      variant: "Rosso red · Boxed",
      image: diecast,
      keywords: ["diecast", "die-cast", "model car", "1:18", "scale", "classic car"],
      demoSourcePrice: 8,
    },
    listings: { ebay: [30, 35, 38, 42], vinted: [25] },
    sold: null,
  },
  {
    product: {
      id: "brewmate-b15",
      name: "Brewmate Barista 15-bar Espresso Machine",
      brand: "Brewmate",
      model: "BM-B15",
      category: "Home",
      barcode: "2009012345671",
      variant: "Stainless steel · 2022",
      image: espresso,
      keywords: ["coffee", "espresso", "machine", "kitchen", "barista"],
      demoSourcePrice: 22,
    },
    listings: { ebay: [45, 50, 55, 58, 60], vinted: [40, 45] },
    sold: [[48, 4, "ebay"], [50, 7, "ebay"], [52, 11, "vinted"], [53, 16, "ebay"], [55, 22, "ebay"]],
  },
];

function daysBefore(iso: string, days: number) {
  return new Date(new Date(iso).getTime() - days * 86_400_000).toISOString();
}

export const DEMO_PRODUCTS: Product[] = seeds.map(({ product }) => ({
  ...product,
  isDemo: true,
  identifiers: [
    ...(product.barcode ? [{ label: "EAN (demo)", value: product.barcode }] : []),
    { label: "Model", value: product.model },
  ],
}));

export const DEMO_LISTINGS: Record<string, Partial<Record<Marketplace, Listing[]>>> = Object.fromEntries(
  seeds.map(({ product, listings }) => [
    product.id,
    Object.fromEntries(
      (Object.entries(listings) as [Marketplace, number[]][]).map(([mk, prices]) => [
        mk,
        prices.map((price, i) => ({
          id: `${product.id}-${mk}-${i}`,
          title: `${product.name}${product.variant ? ` – ${product.variant.split(" · ")[0]}` : ""}`,
          price,
          condition: CONDS[(i + mk.length) % CONDS.length] as Condition,
          location: TOWNS[(i * 3 + mk.length) % TOWNS.length],
        })),
      ]),
    ),
  ]),
);

export const DEMO_SOLD: Record<string, SoldComp[] | null> = Object.fromEntries(
  seeds.map(({ product, sold }) => [
    product.id,
    sold
      ? sold.map(([price, days, mk], i) => ({
          id: `${product.id}-sold-${i}`,
          title: product.name,
          price,
          date: daysBefore(DEMO_SNAPSHOT_TIME, days),
          condition: CONDS[(i + 1) % CONDS.length] as Condition,
          marketplace: mk,
        }))
      : null,
  ]),
);
