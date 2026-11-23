import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { vintedSearchUrl } from "@/lib/research/marketplace-links";

/** Vinted has no public search API, so we open the user's search on Vinted UK instead of showing prices. */
export function VintedLinkCard({ query }: { query: string }) {
  return (
    <section className="card-surface flex flex-wrap items-center justify-between gap-3 p-4" aria-label="Check on Vinted">
      <div className="min-w-0">
        <h2 className="font-display text-base font-semibold">Vinted UK</h2>
        <p className="text-xs text-muted-foreground">Vinted doesn't share listing data with apps, so prices can't show here. Compare on their site.</p>
      </div>
      <Button asChild variant="secondary" size="sm">
        <a href={vintedSearchUrl(query)} target="_blank" rel="noreferrer noopener">
          Check on Vinted <ExternalLink />
        </a>
      </Button>
    </section>
  );
}
