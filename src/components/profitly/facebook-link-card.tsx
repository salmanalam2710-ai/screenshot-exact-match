import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { facebookMarketplaceSearchUrl } from "@/lib/research/marketplace-links";

/** Facebook shares no Marketplace listings with apps, so we open the search on Facebook's own site instead of showing prices. */
export function FacebookLinkCard({ query }: { query: string }) {
  return (
    <section className="card-surface flex flex-wrap items-center justify-between gap-3 p-4" aria-label="Search Facebook Marketplace">
      <div className="min-w-0">
        <h2 className="font-display text-base font-semibold">Facebook Marketplace</h2>
        <p className="text-xs text-muted-foreground">
          Facebook doesn't share listings or prices with apps, so none show here. Search on their site.
        </p>
      </div>
      <Button asChild variant="secondary" size="sm">
        <a href={facebookMarketplaceSearchUrl(query)} target="_blank" rel="noreferrer noopener">
          Search Facebook Marketplace <ExternalLink />
        </a>
      </Button>
    </section>
  );
}
