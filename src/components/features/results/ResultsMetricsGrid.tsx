import { Card, CardContent } from "@/components/shared/Card";
import type { PortfolioOptimizationSummary } from "@/lib/cost-engine/types";

interface ResultsMetricsGridProps {
  readonly summary: PortfolioOptimizationSummary;
  readonly includeMeterline: boolean;
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: amount > 0 && amount < 10 ? 2 : 0,
    maximumFractionDigits: amount > 0 && amount < 10 ? 2 : 0,
  }).format(amount);
}

export function ResultsMetricsGrid({
  summary,
  includeMeterline,
}: ResultsMetricsGridProps) {
  const optimizedMonthly = includeMeterline
    ? summary.optimizedWithMeterlineUsd
    : summary.optimizedBeforeMeterlineUsd;
  const monthlySavings = includeMeterline
    ? summary.monthlyTotalSavingsWithMeterlineUsd
    : summary.monthlyDirectSavingsUsd;
  const annualSavings = includeMeterline
    ? summary.annualTotalSavingsWithMeterlineUsd
    : summary.annualDirectSavingsUsd;
  const savingsPct = includeMeterline
    ? summary.totalSavingsPctWithMeterline
    : summary.directSavingsPct;

  const cards = [
    {
      label: "Current monthly spend",
      value: formatUsd(summary.baselineMonthlyCostUsd),
      detail: `${summary.pricedWorkloadCount} priced workload${summary.pricedWorkloadCount === 1 ? "" : "s"}`,
      tone: "text-slate-100",
    },
    {
      label: "Optimized monthly spend",
      value: formatUsd(optimizedMonthly),
      detail: includeMeterline
        ? "Includes assumed 20% Meterline tier"
        : "Direct provider optimizations only",
      tone: "text-blue-300",
    },
    {
      label: "Monthly savings",
      value: formatUsd(monthlySavings),
      detail: `${savingsPct.toFixed(1)}% reduction`,
      tone: monthlySavings > 0 ? "text-emerald-400" : "text-slate-300",
    },
    {
      label: "Annual savings",
      value: formatUsd(annualSavings),
      detail: "12-month projected run-rate",
      tone: annualSavings > 0 ? "text-emerald-400" : "text-slate-300",
    },
  ] as const;

  return (
    <div
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      aria-label="Optimization summary metrics"
    >
      {cards.map((card) => (
        <Card key={card.label} elevated>
          <CardContent className="p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              {card.label}
            </p>
            <p
              className={`mt-2 font-mono text-2xl font-semibold tabular-nums sm:text-3xl ${card.tone}`}
            >
              {card.value}
            </p>
            <p className="mt-1.5 text-xs text-slate-400">{card.detail}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
