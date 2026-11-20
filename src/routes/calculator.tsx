import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/profitly/bits";
import { MaxBuyPanel } from "@/components/profitly/max-buy";
import { ProfitCalculatorInputs, ProfitResults } from "@/components/profitly/profit-calculator";
import { useCalculator } from "@/hooks/use-calculator";

export const Route = createFileRoute("/calculator")({
  head: () => ({
    meta: [
      { title: "Resale profit calculator (GBP) — Profitly" },
      { name: "description", content: "Work out net profit, ROI, margin, break-even and maximum buy price after fees, postage and costs." },
      { property: "og:title", content: "Resale profit calculator — Profitly" },
      { property: "og:description", content: "Net profit, ROI, margin, break-even and maximum buy price for UK resellers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CalculatorPage,
});

function CalculatorPage() {
  const calc = useCalculator({ purchasePrice: 8, sellingPrice: 30, marketplace: "ebay" });
  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Profit calculator"
        description="Every number updates as you type. Fee presets are assumptions — set them to match your account."
      />
      <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
        <div className="card-surface min-w-0 p-4 md:p-5">
          <ProfitCalculatorInputs calc={calc} />
        </div>
        <div className="space-y-5 lg:sticky lg:top-6 lg:self-start">
          <ProfitResults calc={calc} />
          <MaxBuyPanel calc={calc} />
        </div>
      </div>
    </div>
  );
}
