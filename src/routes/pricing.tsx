import { createFileRoute } from "@tanstack/react-router";
import { Check, Clock, FlaskConical } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/profitly/bits";
import { formatGBP } from "@/lib/format";
import { PLANS, type PlanFeature } from "@/lib/plans";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Plans and pricing — Profitly" },
      { name: "description", content: "Free, Plus (£2.99/month) and Pro (£5.99/month) plans for UK resellers." },
      { property: "og:title", content: "Plans and pricing — Profitly" },
      { property: "og:description", content: "Free, Plus and Pro plans for UK resellers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PricingPage,
});

function FeatureIcon({ status }: { status: PlanFeature["status"] }) {
  if (status === "available") return <Check className="size-4 text-profit" aria-label="Available" />;
  if (status === "demo") return <FlaskConical className="size-4 text-demo" aria-label="Demo data only" />;
  return <Clock className="size-4 text-muted-foreground" aria-label="Coming soon" />;
}

function PricingPage() {
  const [annual, setAnnual] = useState(false);
  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Plans"
        description="Proposed pricing. Payments aren't connected yet, so nobody can be charged — you're on Free."
      />

      <div className="mb-5 inline-flex rounded-xl border border-border bg-surface p-1" role="radiogroup" aria-label="Billing period">
        {[false, true].map((a) => (
          <button
            key={String(a)}
            role="radio"
            aria-checked={annual === a}
            onClick={() => setAnnual(a)}
            className={cn("h-9 rounded-lg px-4 text-sm font-medium", annual === a ? "bg-surface-raised text-foreground" : "text-muted-foreground")}
          >
            {a ? "Annual" : "Monthly"}
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {PLANS.map((plan) => {
          const featured = plan.id === "plus";
          const showAnnual = annual && plan.annual;
          return (
            <article key={plan.id} className={cn("card-surface flex flex-col p-5", featured && "border-primary/50 shadow-glow")}>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">{plan.name}</h2>
                {plan.id === "free" && <Badge variant="profit">Current plan</Badge>}
                {featured && plan.id !== "free" && <Badge variant="info">Most popular</Badge>}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{plan.tagline}</p>
              <p className="mt-4">
                <span className="tabular font-display text-4xl font-bold">
                  {showAnnual ? formatGBP(plan.annual ?? 0) : plan.monthly === 0 ? "£0" : formatGBP(plan.monthly)}
                </span>
                <span className="text-sm text-muted-foreground">{showAnnual ? " / year" : " / month"}</span>
              </p>
              {annual && !plan.annual && plan.monthly > 0 && (
                <p className="mt-1 text-xs text-muted-foreground">Annual billing not offered for this plan.</p>
              )}
              {showAnnual && <p className="mt-1 text-xs text-profit">Save {formatGBP(plan.monthly * 12 - (plan.annual ?? 0))} vs monthly</p>}
              <p className="mt-3 rounded-lg bg-surface px-3 py-2 text-sm font-medium">{plan.scansLabel}</p>
              <ul className="mt-4 flex-1 space-y-2.5 text-sm">
                {plan.features.map((f) => (
                  <li key={f.label} className="flex gap-2.5">
                    <span className="mt-0.5"><FeatureIcon status={f.status} /></span>
                    <span className={cn(f.status === "coming" && "text-muted-foreground")}>
                      {f.label}
                      {f.status === "coming" && <span className="text-xs"> · coming soon</span>}
                    </span>
                  </li>
                ))}
              </ul>
              <Button className="mt-5 w-full" variant={featured ? "default" : "secondary"} disabled>
                {plan.id === "free" ? "Your plan" : "Payments not connected yet"}
              </Button>
            </article>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5"><Check className="size-3.5 text-profit" /> Works in this version</span>
        <span className="flex items-center gap-1.5"><FlaskConical className="size-3.5 text-demo" /> Works with demo data only</span>
        <span className="flex items-center gap-1.5"><Clock className="size-3.5" /> Not built yet</span>
      </div>
      <p className="mt-4 max-w-2xl text-xs text-muted-foreground">
        Scan allowances will be enforced on our servers once accounts are live. We won't offer unlimited scans until data costs are proven.
      </p>
    </div>
  );
}
