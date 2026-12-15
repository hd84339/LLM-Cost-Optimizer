import { ArrowRight, Lock, Sparkles } from "lucide-react";
import { OptimizationBreakdownChart } from "@/components/features/results/OptimizationBreakdownChart";
import {
  formatUsd,
  ResultsMetricsGrid,
} from "@/components/features/results/ResultsMetricsGrid";
import { WorkloadResultCard } from "@/components/features/results/WorkloadResultCard";
import { Badge } from "@/components/shared/Badge";
import { LinkButton } from "@/components/shared/Button";
import { Card, CardContent } from "@/components/shared/Card";
import type { PublicReportData } from "@/lib/db/reports-repository";

interface PublicReportViewProps {
  readonly report: PublicReportData;
}

function formatCompactTokens(tokens: number): string {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(tokens);
}

export function PublicReportView({ report }: PublicReportViewProps) {
  const { summary, includeMeterlineDiscount } = report;
  const optimizedMonthly = includeMeterlineDiscount
    ? summary.optimizedWithMeterlineUsd
    : summary.optimizedBeforeMeterlineUsd;

  const formattedDate = new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(report.createdAt));

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-[#0b1224] p-4 sm:flex-row sm:items-center sm:px-5">
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-300">
          <Badge variant="accent">Public Optimization Report</Badge>
          <Badge variant="neutral">Generated {formattedDate} UTC</Badge>
          <span className="inline-flex items-center gap-1.5 text-slate-400">
            <Lock className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            Email, company, and contact details are omitted
          </span>
        </div>

        <LinkButton
          href="/analyze"
          variant="primary"
          size="sm"
          className="shrink-0"
        >
          Analyze your own workloads
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </LinkButton>
      </div>

      <ResultsMetricsGrid
        summary={summary}
        includeMeterline={includeMeterlineDiscount}
      />

      <Card elevated>
        <CardContent className="p-5 sm:p-6">
          <h2 className="text-base font-semibold text-slate-100">
            Configured Workloads &amp; Token Volumes
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Summary of models and monthly token traffic covered by this report.
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="pb-2.5 pr-4 font-medium">Workload</th>
                  <th className="pb-2.5 pr-4 font-medium">Current Model</th>
                  <th className="pb-2.5 pr-4 font-medium">Monthly Requests</th>
                  <th className="pb-2.5 pr-4 font-medium">Monthly Tokens (In / Out)</th>
                  <th className="pb-2.5 font-medium text-right">Baseline Spend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {summary.workloads.map((item) => (
                  <tr key={item.workloadId} className="text-slate-200">
                    <td className="py-3 pr-4 font-medium">
                      {item.label.trim() || "Configured workload"}
                    </td>
                    <td className="py-3 pr-4">
                      {item.currentProviderName} &middot;{" "}
                      <span className="text-slate-300">
                        {item.currentModelName}
                      </span>
                    </td>
                    <td className="py-3 pr-4 font-mono tabular-nums">
                      {item.monthlyRequests.toLocaleString("en-US")}
                    </td>
                    <td className="py-3 pr-4 font-mono tabular-nums text-slate-300">
                      {formatCompactTokens(item.monthlyInputTokens)} /{" "}
                      {formatCompactTokens(item.monthlyOutputTokens)}
                    </td>
                    <td className="py-3 text-right font-mono font-semibold tabular-nums">
                      {item.pricingAvailable
                        ? formatUsd(item.baselineMonthlyCostUsd)
                        : "Unpriced"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <OptimizationBreakdownChart
        levers={summary.levers}
        baselineMonthlyUsd={summary.baselineMonthlyCostUsd}
        optimizedMonthlyUsd={optimizedMonthly}
        includeMeterline={includeMeterlineDiscount}
      />

      <section aria-labelledby="public-workloads-heading" className="space-y-4">
        <div>
          <h2
            id="public-workloads-heading"
            className="text-xl font-semibold tracking-tight text-slate-50"
          >
            Recommended Model &amp; Architecture Changes
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Sequential optimizations computed deterministically from verified
            provider pricing and task-specific quality tiers.
          </p>
        </div>

        <div className="space-y-5">
          {summary.workloads.map((result) => (
            <WorkloadResultCard
              key={result.workloadId}
              result={result}
              includeMeterline={includeMeterlineDiscount}
            />
          ))}
        </div>
      </section>

      <Card
        elevated
        className="border-blue-500/35 bg-gradient-to-br from-blue-950/40 via-[#0b1224] to-[#081020]"
      >
        <CardContent className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-base font-semibold text-slate-50">
              Want to model your own LLM endpoints?
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              Run a deterministic audit across OpenAI, Anthropic, Google Gemini,
              Mistral, DeepSeek, and Groq in under two minutes.
            </p>
          </div>
          <LinkButton
            href="/analyze"
            variant="primary"
            size="md"
            className="shrink-0"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Analyze my LLM costs
          </LinkButton>
        </CardContent>
      </Card>
    </div>
  );
}
