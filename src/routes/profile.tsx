import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Camera, CreditCard, Database, Image, KeyRound, LogIn, PlugZap, ScanBarcode, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { PageHeader, SectionTitle } from "@/components/profitly/bits";
import { MoneyField } from "@/components/profitly/money-field";
import { UsageMeter } from "@/components/profitly/usage-meter";
import { actions, useAppState, type CostDefaults } from "@/lib/store";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile and settings — Profitly" },
      { name: "description", content: "Your plan, scan usage, default selling costs and integration status." },
      { property: "og:title", content: "Profile and settings — Profitly" },
      { property: "og:description", content: "Your plan, scan usage and default selling costs." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProfilePage,
});

const INTEGRATIONS = [
  { name: "eBay listings", detail: "Live UK asking prices on Search — product pages still use demo prices", icon: ShoppingBag, status: "Connected" },
  { name: "eBay sold prices", detail: "Needs an authorised completed-sales source", icon: ShoppingBag, status: "Not connected" },
  { name: "Vinted", detail: "Search opens Vinted — listings and prices aren't shown here", icon: ShoppingBag, status: "External search" },
  { name: "Depop", detail: "No public API confirmed — investigating partners", icon: ShoppingBag, status: "Not connected" },
  { name: "Barcode product lookup", detail: "Live eBay barcode search; a separate product database isn't connected", icon: ScanBarcode, status: "eBay search" },
  { name: "Camera scanning", detail: "Runs on your device where the browser allows", icon: Camera, status: "On device" },
  { name: "Photo recognition", detail: "AI guesses products from your photos", icon: Image, status: "Connected" },
  { name: "Payments", detail: "Subscription billing", icon: CreditCard, status: "Not connected" },
  { name: "Accounts & cloud sync", detail: "Sign-in, password reset, saved data", icon: Database, status: "Not connected" },
] as const;

function ProfilePage() {

  return (
    <div className="animate-fade-up space-y-8">
      <PageHeader title="Profile" />

      <section className="card-surface flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <KeyRound className="size-5" />
          </div>
          <div>
            <p className="font-semibold">Guest on this device</p>
            <p className="text-sm text-muted-foreground">Your watchlist and inventory are saved in this browser only.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="profit">Free plan</Badge>
          <Button variant="secondary" disabled title="Accounts arrive in Phase 2">
            <LogIn /> Sign in · coming soon
          </Button>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <SectionTitle title="Usage" action={<Link to="/pricing" className="text-sm text-primary">See plans</Link>} />
          <UsageMeter showUpgrade={false} />
        </section>

        <section>
          <SectionTitle title="Default costs" />
          <div className="card-surface space-y-3 p-4">
            <p className="text-xs text-muted-foreground">Used to pre-fill calculators and estimate watchlist profit.</p>
            <div className="grid grid-cols-2 gap-3">
              <DefaultField k="sellerPostage" label="Postage you pay" />
              <DefaultField k="packaging" label="Packaging" />
              <DefaultField k="preparation" label="Cleaning / repair" />
              <DefaultField k="other" label="Other expenses" />
              <DefaultField k="targetProfit" label="Target profit per item" className="col-span-2" />
            </div>
          </div>
        </section>
      </div>

      <section>
        <SectionTitle title="Data sources" />
        <ul className="card-surface divide-y divide-border">
          {INTEGRATIONS.map(({ name, detail, icon: Icon, status }) => (
            <li key={name} className="flex items-center gap-3 p-4">
              <Icon className="size-5 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{name}</p>
                <p className="text-xs text-muted-foreground">{detail}</p>
              </div>
              <Badge variant={status === "On device" ? "info" : "muted"}>
                {status === "Not connected" && <PlugZap />}
                {status}
              </Badge>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" className="text-loss hover:bg-loss-soft hover:text-loss">
              <Trash2 /> Clear all data on this device
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="border-border bg-popover">
            <AlertDialogHeader>
              <AlertDialogTitle>Clear everything?</AlertDialogTitle>
              <AlertDialogDescription>
                This deletes your watchlist, inventory, recent views and settings from this browser. It can't be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={() => {
                  actions.resetAll();
                  toast("All local data cleared");
                }}
              >
                Clear data
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </section>
    </div>
  );
}

function DefaultField({ k, label, className }: { k: keyof CostDefaults; label: string; className?: string }) {
  const stored = useAppState((s) => s.defaults[k]);
  const [text, setText] = useState("");
  // Sync from storage (on load / reset) unless the text already represents the stored value.
  useEffect(() => {
    setText((t) => ((Number.parseFloat(t) || 0) === stored ? t : stored === 0 ? "" : String(stored)));
  }, [stored]);
  return (
    <MoneyField
      className={className}
      label={label}
      value={text}
      onChange={(v) => {
        setText(v);
        const n = Number.parseFloat(v);
        actions.setDefaults({ [k]: Number.isFinite(n) && n >= 0 ? n : 0 });
      }}
    />
  );
}
