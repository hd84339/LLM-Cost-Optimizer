import { AlertTriangle, ArrowRight } from "lucide-react";
import { Badge } from "@/components/shared/Badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/shared/Card";
import { formatUsd } from "@/components/features/results/ResultsMetricsGrid";
import type { WorkloadOptimizationResult } from "@/lib/cost-engine/types";

interface WorkloadResultCardProps {
  readonly result: WorkloadOptimizationResult;
  readonly includeMeterline: boolean;
}

export function WorkloadResultCard({
  result,
  includeMeterline,
}: WorkloadResultCardProps) {
  const optimizedSpend = includeMeterline
    ? result.optimizedWithMeterlineUsd
    : result.optimizedBeforeMeterlineUsd;
  const savings = includeMeterline
    ? result.totalSavingsWithMeterlineUsd
    : result.directSavingsUsd;
  const savingsPct = includeMeterline
    ? result.savingsPctWithMeterline
    : result.savingsPctBeforeMeterline;

  return (
    <Card elevated>
      <CardHeader className="border-b border-slate-800/80 pb-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="neutral">
                {result.currentProviderName} &middot; {result.currentModelName}
              </Badge>
              {result.recommendedModelName &&
                result.recommendedModelId !== result.currentModelId && (
                  <>
                    <ArrowRight
                      className="h-3.5 w-3.5 text-blue-400"
                      aria-hidden="true"
                    />
                    <Badge variant="accent">
                      {result.recommendedProviderName} &middot;{" "}
                      {result.recommendedModelName}
                    </Badge>
                  </>
                )}
            </div>
            <CardTitle className="mt-3">
              {result.label.trim() || "Configured workload"}
            </CardTitle>
            <CardDescription>{result.explanation}</CardDescription>
          </div>

          {result.pricingAvailable ? (
            <div className="shrink-0 rounded-xl border border-slate-800 bg-[#060b18] px-4 py-3 text-left sm:text-right">
              <p className="text-xs text-slate-400">
                {formatUsd(result.baselineMonthlyCostUsd)} &rarr;{" "}
                <span className="font-semibold text-slate-100">
                  {formatUsd(optimizedSpend)}
                </span>
              </p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-emerald-400">
                Save {formatUsd(savings)}/mo ({savingsPct.toFixed(1)}%)
              </p>
            </div>
          ) : (
            <Badge variant="illustrative">Pricing unavailable</Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-5 p-5 sm:p-6">
        {result.pricingAvailable && (
          <div className="grid gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-slate-800/80 bg-[#060b18]/70 p-3 text-xs">
              <p className="text-slate-400">Model downgrade</p>
              <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-slate-100">
                {formatUsd(result.levers.modelDowngradeUsd)}/mo
              </p>
            </div>
            <div className="rounded-lg border border-slate-800/80 bg-[#060b18]/70 p-3 text-xs">
              <p className="text-slate-400">Prompt caching</p>
              <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-slate-100">
                {formatUsd(result.levers.promptCachingUsd)}/mo
              </p>
            </div>
            <div className="rounded-lg border border-slate-800/80 bg-[#060b18]/70 p-3 text-xs">
              <p className="text-slate-400">Batch processing</p>
              <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-slate-100">
                {formatUsd(result.levers.batchProcessingUsd)}/mo
              </p>
            </div>
            <div className="rounded-lg border border-slate-800/80 bg-[#060b18]/70 p-3 text-xs">
              <p className="text-slate-400">Routing</p>
              <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-slate-100">
                {formatUsd(result.levers.routingUsd)}/mo
              </p>
            </div>
          </div>
        )}

        {result.topModelOptions.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold text-slate-100">
              Top {result.topModelOptions.length} defensible model option
              {result.topModelOptions.length === 1 ? "" : "s"}
            </h4>
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              {result.topModelOptions.map((option) => (
                <div
                  key={`${option.provider}:${option.modelId}`}
                  className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#060b18]/80 p-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-medium text-blue-300">
                        {option.providerName}
                      </span>
                      <Badge
                        variant={
                          option.confidence === "provisional"
                            ? "illustrative"
                            : "neutral"
                        }
                        className="px-2 py-0.5 text-[11px]"
                      >
                        {option.taskTier} &middot; {option.confidence}
                      </Badge>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-slate-50">
                      {option.displayName}
                    </p>
                    <p className="mt-1 font-mono text-base font-semibold tabular-nums text-emerald-400">
                      {formatUsd(option.estimatedMonthlyCostUsd)}/mo
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">
                      <strong className="text-slate-200">Strengths:</strong>{" "}
                      {option.strengths}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                      <strong className="text-slate-300">Trade-offs:</strong>{" "}
                      {option.tradeoffs}
                    </p>
                  </div>
                  <p className="mt-3 border-t border-slate-800/80 pt-2.5 text-xs text-slate-400">
                    {option.reason}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {(result.notes.length > 0 || result.routingAssumption.applied) && (
          <div className="rounded-lg border border-slate-800 bg-[#060b18]/60 p-3.5 text-xs text-slate-300">
            <div className="flex items-start gap-2">
              <AlertTriangle
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300"
                aria-hidden="true"
              />
              <ul className="space-y-1">
                {result.routingAssumption.applied && (
                  <li>{result.routingAssumption.reasoning}</li>
                )}
                {result.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
