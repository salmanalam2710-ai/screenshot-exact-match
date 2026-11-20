import { CircleHelp, Lightbulb, Search, ThumbsDown, ThumbsUp } from "lucide-react";
import type { Recommendation } from "@/lib/recommendation";
import { cn } from "@/lib/utils";

const ICON = { positive: ThumbsUp, info: Lightbulb, warning: ThumbsDown, muted: CircleHelp };

export function RecommendationPanel({ rec }: { rec: Recommendation }) {
  const Icon = ICON[rec.tone];
  return (
    <section
      aria-labelledby="rec-title"
      className={cn(
        "rounded-xl border p-4 md:p-5",
        rec.tone === "positive" && "border-primary/30 bg-profit-soft",
        rec.tone === "info" && "border-info/30 bg-info-soft",
        rec.tone === "warning" && "border-loss/30 bg-loss-soft",
        rec.tone === "muted" && "border-border bg-surface",
      )}
    >
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Decision support</p>
      <h3
        id="rec-title"
        className={cn(
          "mt-1 flex items-center gap-2 font-display text-xl font-bold",
          rec.tone === "positive" && "text-profit",
          rec.tone === "info" && "text-info",
          rec.tone === "warning" && "text-loss",
        )}
      >
        <Icon className="size-5" /> {rec.label}
      </h3>
      <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
        {rec.reasons.map((r) => (
          <li key={r} className="flex gap-2">
            <span aria-hidden className="mt-2 size-1 shrink-0 rounded-full bg-muted-foreground" />
            {r}
          </li>
        ))}
        <li className="flex gap-2">
          <span aria-hidden className="mt-2 size-1 shrink-0 rounded-full bg-muted-foreground" />
          Selling speed: not enough sales history to estimate.
        </li>
      </ul>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Search className="size-3.5" /> A guide, not a guarantee — check the item's condition and the listings yourself.
      </p>
    </section>
  );
}
