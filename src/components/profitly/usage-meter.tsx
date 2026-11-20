import { Link } from "@tanstack/react-router";
import { Zap } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { FREE_SCAN_LIMIT } from "@/lib/plans";
import { useScansThisMonth } from "@/lib/store";
import { cn } from "@/lib/utils";

export function UsageMeter({ className, showUpgrade = true }: { className?: string; showUpgrade?: boolean }) {
  const used = useScansThisMonth();
  const left = Math.max(0, FREE_SCAN_LIMIT - used);
  const pct = Math.min(100, (used / FREE_SCAN_LIMIT) * 100);
  const over = used >= FREE_SCAN_LIMIT;

  return (
    <div className={cn("card-surface p-4", className)}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">Research scans</p>
        <p className="tabular font-mono text-sm">
          <span className={over ? "text-loss" : "text-foreground"}>{used}</span>
          <span className="text-muted-foreground"> / {FREE_SCAN_LIMIT}</span>
        </p>
      </div>
      <Progress value={pct} className="mt-3 h-2 bg-muted" aria-label={`${used} of ${FREE_SCAN_LIMIT} scans used this month`} />
      <p className="mt-2 text-xs text-muted-foreground">
        {over ? "Free allowance used this month." : `${left} free scan${left === 1 ? "" : "s"} left this month.`}{" "}
        <span className="text-muted-foreground/80">Preview counter on this device — not enforced yet.</span>
      </p>
      {showUpgrade && (
        <Link
          to="/pricing"
          className="mt-3 flex items-center justify-between rounded-lg bg-profit-soft px-3 py-2.5 text-sm font-medium text-profit transition-colors hover:bg-primary/20"
        >
          <span className="flex items-center gap-2">
            <Zap className="size-4" /> Plus: 300 scans for £2.99/mo
          </span>
          <span aria-hidden>→</span>
        </Link>
      )}
    </div>
  );
}
