import { Boxes, Coffee, FlaskConical, Footprints, Gamepad2, Shirt, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { formatGBP } from "@/lib/format";
import { profitTone } from "@/lib/profit";
import type { Category, MatchQuality, Product, SourceStatus } from "@/lib/research/types";
import { cn } from "@/lib/utils";

export function DemoBadge({ label = "Demo data", className }: { label?: string; className?: string }) {
  return (
    <Badge variant="demo" className={className}>
      <FlaskConical />
      {label}
    </Badge>
  );
}

export function SourceBadge({ status }: { status: SourceStatus }) {
  if (status === "demo") return <DemoBadge />;
  if (status === "live") return <Badge variant="profit">Live</Badge>;
  if (status === "error") return <Badge variant="loss">Unavailable</Badge>;
  return <Badge variant="muted">Not connected</Badge>;
}

export function MatchBadge({ quality }: { quality: MatchQuality }) {
  if (quality === "exact") return <Badge variant="profit">Exact match</Badge>;
  if (quality === "close") return <Badge variant="info">Close match</Badge>;
  return <Badge variant="muted">Possible match</Badge>;
}

const CATEGORY_ICON: Record<Category, typeof Shirt> = {
  Clothing: Shirt,
  Trainers: Footprints,
  Electronics: Gamepad2,
  Collectibles: Sparkles,
  Home: Coffee,
};

export function CategoryIcon({ category, className }: { category: Category; className?: string }) {
  const Icon = CATEGORY_ICON[category] ?? Boxes;
  return <Icon className={className} />;
}

export function ProductThumb({
  product,
  image,
  category,
  className,
}: {
  product?: Pick<Product, "image" | "name" | "category"> | undefined;
  image?: string | undefined;
  category?: Category | undefined;
  className?: string | undefined;
}) {
  const src = image ?? product?.image;
  const cat = category ?? product?.category ?? "Home";
  return (
    <div className={cn("relative shrink-0 overflow-hidden rounded-xl border border-border bg-surface-raised", className)}>
      {src ? (
        <img src={src} alt={product?.name ?? ""} loading="lazy" className="size-full object-cover" />
      ) : (
        <div className="flex size-full items-center justify-center text-muted-foreground" aria-label="No image available">
          <CategoryIcon category={cat} className="size-1/3 min-h-5 min-w-5" />
        </div>
      )}
    </div>
  );
}

export function Money({
  value,
  signed,
  toned,
  className,
}: {
  value: number;
  signed?: boolean | undefined;
  toned?: boolean | undefined;
  className?: string | undefined;
}) {
  const tone = profitTone(value);
  return (
    <span
      className={cn(
        "tabular font-mono",
        toned && tone === "positive" && "text-profit",
        toned && tone === "negative" && "text-loss",
        toned && tone === "neutral" && "text-neutral-amount",
        className,
      )}
    >
      {formatGBP(value, { signed })}
    </span>
  );
}

export function SectionTitle({ title, action, className }: { title: string; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("mb-3 flex items-end justify-between gap-3", className)}>
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      {action}
    </div>
  );
}

export function PageHeader({ title, description, action }: { title: string; description?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-foreground md:text-3xl">{title}</h1>
        {description && <p className="mt-1 max-w-xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ icon, title, body, action }: { icon: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="card-surface flex flex-col items-center px-6 py-12 text-center">
      <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground [&_svg]:size-6">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Stat({ label, children, hint }: { label: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-3.5">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 text-lg font-semibold text-foreground">{children}</p>
      {hint && <p className="mt-0.5 text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}
