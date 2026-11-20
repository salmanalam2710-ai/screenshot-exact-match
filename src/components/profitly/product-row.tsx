import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import type { MatchQuality, Product } from "@/lib/research/types";
import { ProductThumb } from "./bits";

export function ProductRow({
  product,
  meta,
  right,
  match,
}: {
  product: Product;
  meta?: ReactNode;
  right?: ReactNode;
  match?: MatchQuality | undefined;
}) {
  return (
    <Link
      to="/product/$id"
      params={{ id: product.id }}
      search={{ m: match }}
      className="card-surface group flex items-center gap-3 p-3 transition-colors hover:border-border-strong"
    >
      <ProductThumb product={product} className="size-16" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-foreground">{product.name}</p>
        <p className="truncate text-xs text-muted-foreground">
          {product.brand} · {product.model}
          {product.variant && <> · {product.variant}</>}
        </p>
        {meta && <div className="mt-1.5 flex flex-wrap items-center gap-1.5">{meta}</div>}
      </div>
      {right}
      <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}
