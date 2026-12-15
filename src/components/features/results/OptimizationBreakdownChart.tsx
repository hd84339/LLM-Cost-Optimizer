"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/shared/Card";
import { formatUsd } from "@/components/features/results/ResultsMetricsGrid";
import type { LeverBreakdown } from "@/lib/cost-engine/types";

interface OptimizationBreakdownChartProps {
  readonly levers: LeverBreakdown;
  readonly baselineMonthlyUsd: number;
  readonly optimizedMonthlyUsd: number;
  readonly includeMeterline: boolean;
}

export function OptimizationBreakdownChart({
  levers,
  baselineMonthlyUsd,
  optimizedMonthlyUsd,
  includeMeterline,
}: OptimizationBreakdownChartProps) {
  const leverData = [
    { name: "Downgrade", label: "Model downgrade", savings: levers.modelDowngradeUsd, color: "#3b82f6" },
    { name: "Caching", label: "Prompt caching", savings: levers.promptCachingUsd, color: "#60a5fa" },
    { name: "Batch", label: "Batch pricing", savings: levers.batchProcessingUsd, color: "#10b981" },
    { name: "Routing", label: "Routing", savings: levers.routingUsd, color: "#34d399" },
    ...(includeMeterline
      ? [
          {
            name: "Meterline",
            label: "Meterline (20% assumed)",
            savings: levers.meterlineCommittedUsd,
            color: "#f59e0b",
          },
        ]
      : []),
  ];

  const spendComparisonData = [
    { name: "Current spend", amount: baselineMonthlyUsd, color: "#64748b" },
    { name: "Optimized spend", amount: optimizedMonthlyUsd, color: "#10b981" },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <Card elevated className="lg:col-span-7">
        <CardHeader>
          <CardTitle>Optimization Lever Breakdown</CardTitle>
          <CardDescription>
            Non-overlapping monthly USD savings applied sequentially from baseline
            spend.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart
                data={leverData}
                margin={{ top: 10, right: 16, left: 4, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="name"
                  stroke="#94a3b8"
                  tick={{ fill: "#cbd5e1", fontSize: 11 }}
                  interval={0}
                  angle={-12}
                  textAnchor="end"
                  height={52}
                />
                <YAxis
                  stroke="#94a3b8"
                  tick={{ fill: "#cbd5e1", fontSize: 11 }}
                  tickFormatter={(value: number) => `$${value}`}
                />
                <Tooltip
                  cursor={{ fill: "rgba(59, 130, 246, 0.08)" }}
                  contentStyle={{
                    backgroundColor: "#0b1224",
                    borderColor: "#334155",
                    borderRadius: "0.5rem",
                    color: "#f8fafc",
                    fontSize: "12px",
                  }}
                  formatter={(value: number) => [formatUsd(value), "Monthly savings"]}
                />
                <Bar
                  dataKey="savings"
                  radius={[6, 6, 0, 0]}
                  isAnimationActive={false}
                >
                  {leverData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <dl className="mt-4 grid gap-2 border-t border-slate-800 pt-4 sm:grid-cols-2">
            {leverData.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-[#060b18]/70 px-3 py-2 text-xs"
              >
                <dt className="text-slate-300">{item.label}</dt>
                <dd className="font-mono font-semibold tabular-nums text-slate-100">
                  {formatUsd(item.savings)}/mo
                </dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      <Card elevated className="lg:col-span-5">
        <CardHeader>
          <CardTitle>Baseline vs. Optimized</CardTitle>
          <CardDescription>
            Projected monthly expenditure before and after optimization levers.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart
                data={spendComparisonData}
                margin={{ top: 10, right: 16, left: 4, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="name"
                  stroke="#94a3b8"
                  tick={{ fill: "#cbd5e1", fontSize: 12 }}
                />
                <YAxis
                  stroke="#94a3b8"
                  tick={{ fill: "#cbd5e1", fontSize: 11 }}
                  tickFormatter={(value: number) => `$${value}`}
                />
                <Tooltip
                  cursor={{ fill: "rgba(59, 130, 246, 0.08)" }}
                  contentStyle={{
                    backgroundColor: "#0b1224",
                    borderColor: "#334155",
                    borderRadius: "0.5rem",
                    color: "#f8fafc",
                    fontSize: "12px",
                  }}
                  formatter={(value: number) => [formatUsd(value), "Monthly spend"]}
                />
                <Bar
                  dataKey="amount"
                  radius={[6, 6, 0, 0]}
                  isAnimationActive={false}
                >
                  {spendComparisonData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-4 border-t border-slate-800 pt-4 text-xs leading-relaxed text-slate-400">
            Levers are applied sequentially on remaining spend so discounts from
            model switching, caching, batching, and routing never double-count.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
