import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { productsQuery } from "@/lib/research";
import type { Product } from "@/lib/research/types";
import { ProductThumb } from "./bits";
import { SearchBar } from "./search-bar";

export function WrongMatchSheet({ product }: { product: Product }) {
  const { data = [] } = useQuery(productsQuery());
  const alternatives = data.filter((p) => p.id !== product.id && (p.category === product.category || p.brand === product.brand));

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost">
          <Shuffle /> Wrong product?
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="max-h-[85dvh] overflow-y-auto rounded-t-2xl border-border bg-popover md:mx-auto md:max-w-xl">
        <SheetHeader>
          <SheetTitle>Correct the match</SheetTitle>
          <SheetDescription>
            Size, colour, model year and version can change resale value. Pick the right item or search again.
          </SheetDescription>
        </SheetHeader>
        <div className="space-y-4 px-4 pb-6">
          <SearchBar />
          {alternatives.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-medium text-muted-foreground">Similar items</p>
              <ul className="space-y-2">
                {alternatives.map((p) => (
                  <li key={p.id}>
                    <Link
                      to="/product/$id"
                      params={{ id: p.id }}
                      search={{ m: "exact" }}
                      className="flex items-center gap-3 rounded-xl border border-border p-2.5 hover:border-border-strong"
                    >
                      <ProductThumb product={p} className="size-12" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{p.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{p.model} · {p.variant}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
