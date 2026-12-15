"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, Info, SlidersHorizontal } from "lucide-react";
import { MeterlineConversionBanner } from "@/components/features/results/MeterlineConversionBanner";
import { OptimizationBreakdownChart } from "@/components/features/results/OptimizationBreakdownChart";
import { ResultsMetricsGrid } from "@/components/features/results/ResultsMetricsGrid";
import { SaveReportLeadForm } from "@/components/features/results/SaveReportLeadForm";
import { WorkloadResultCard } from "@/components/features/results/WorkloadResultCard";
import { Badge } from "@/components/shared/Badge";
import { LinkButton } from "@/components/shared/Button";
import { Card, CardContent } from "@/components/shared/Card";
import { LoadingCard } from "@/components/shared/LoadingState";
import { useIsHydrated, useWorkloadStore } from "@/hooks/useWorkloadStore";
import { calculatePortfolioOptimization } from "@/lib/cost-engine/calculator";

function ResultsDashboardContent() {
  const { workloads } = useWorkloadStore();
  const [includeMeterline, setIncludeMeterline] = useState(true);
  const [savedReportSlug, setSavedReportSlug] = useState<string | null>(null);

  const summary = useMemo(
    () =>
      calculatePortfolioOptimization(workloads, {
        includeMeterlineDiscount: includeMeterline,
      }),
    [workloads, includeMeterline],
  );

  if (workloads.length === 0) {
    return (
      <Card elevated>
        <CardContent className="p-8 text-center">
          <Info className="mx-auto h-7 w-7 text-blue-400" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-semibold text-slate-100">
            No configured workloads found
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-400">
            Add at least one LLM workload on the configuration page to compute
            deterministic cost baselines and savings recommendations.
          </p>
          <LinkButton href="/analyze" variant="primary" size="md" className="mt-5">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Configure workloads
          </LinkButton>
        </CardContent>
      </Card>
    );
  }

  const optimizedMonthly = includeMeterline
    ? summary.optimizedWithMeterlineUsd
    : summary.optimizedBeforeMeterlineUsd;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-[#0b1224] p-4 sm:flex-row sm:items-center sm:px-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant="accent">Deterministic Engine</Badge>
          <Badge variant="neutral">
            {summary.workloadCount} workload{summary.workloadCount === 1 ? "" : "s"}
          </Badge>
          {summary.unpricedWorkloadCount > 0 && (
            <Badge variant="illustrative">
              {summary.unpricedWorkloadCount} unpriced / enterprise-quoted
            </Badge>
          )}
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-200">
          <input
            type="checkbox"
            checked={includeMeterline}
            onChange={(event) => setIncludeMeterline(event.target.checked)}
            className="h-4 w-4 rounded border-slate-600 bg-[#060b18] text-blue-600 focus:ring-2 focus:ring-blue-500/40"
          />
          <span className="flex items-center gap-1.5">
            <SlidersHorizontal
              className="h-3.5 w-3.5 text-amber-400"
              aria-hidden="true"
            />
            Include assumed 20% Meterline committed tier
          </span>
        </label>
      </div>

      <ResultsMetricsGrid
        summary={summary}
        includeMeterline={includeMeterline}
      />

      <MeterlineConversionBanner
        summary={summary}
        includeMeterline={includeMeterline}
        savedReportSlug={savedReportSlug}
      />

      <OptimizationBreakdownChart
        levers={summary.levers}
        baselineMonthlyUsd={summary.baselineMonthlyCostUsd}
        optimizedMonthlyUsd={optimizedMonthly}
        includeMeterline={includeMeterline}
      />

      <section aria-labelledby="workload-breakdown-heading" className="space-y-4">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2
              id="workload-breakdown-heading"
              className="text-xl font-semibold tracking-tight text-slate-50"
            >
              Per-Workload Cost Breakdown &amp; Model Alternatives
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Each workload is evaluated sequentially against verified provider
              pricing and task-specific quality tiers.
            </p>
          </div>
          <LinkButton href="/analyze" variant="outline" size="sm">
            Edit workloads
          </LinkButton>
        </div>

        <div className="space-y-5">
          {summary.workloads.map((result) => (
            <WorkloadResultCard
              key={result.workloadId}
              result={result}
              includeMeterline={includeMeterline}
            />
          ))}
        </div>
      </section>

      <SaveReportLeadForm
        workloads={workloads}
        includeMeterlineDiscount={includeMeterline}
        onReportCreated={setSavedReportSlug}
      />
    </div>
  );
}

export function ResultsDashboard() {
  const isHydrated = useIsHydrated();

  if (!isHydrated) {
    return (
      <div className="space-y-6">
        <LoadingCard title="Computing deterministic cost breakdown..." />
        <LoadingCard title="Loading optimization charts..." />
      </div>
    );
  }

  return <ResultsDashboardContent />;
}
