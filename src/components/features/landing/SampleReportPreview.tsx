import { ArrowRight, Info } from "lucide-react";
import { Badge } from "@/components/shared/Badge";
import { LinkButton } from "@/components/shared/Button";
import { Card, CardContent } from "@/components/shared/Card";
import { SectionContainer } from "@/components/shared/SectionContainer";

const SAMPLE_WORKLOAD_ROWS = [
  {
    workload: "Customer support triage",
    baselineModel: "Frontier Reasoning",
    recommendedLever: "Balanced downgrade + routing",
    baselineMonthly: "$7,200",
    optimizedMonthly: "$2,520",
    sharePct: 65,
  },
  {
    workload: "Document RAG assistant",
    baselineModel: "Frontier Standard",
    recommendedLever: "Prompt caching (80% static prefix)",
    baselineMonthly: "$6,900",
    optimizedMonthly: "$3,480",
    sharePct: 50,
  },
  {
    workload: "Nightly compliance evals",
    baselineModel: "Frontier Standard",
    recommendedLever: "Batch API pricing window",
    baselineMonthly: "$4,300",
    optimizedMonthly: "$2,850",
    sharePct: 34,
  },
] as const;

const SAMPLE_LEVER_BARS = [
  { label: "Baseline monthly spend", amount: "$18,400", widthPct: 100, tone: "bg-slate-600" },
  { label: "After model downgrade & routing", amount: "$14,220", widthPct: 77, tone: "bg-blue-500/80" },
  { label: "After prompt caching", amount: "$10,800", widthPct: 59, tone: "bg-blue-500" },
  { label: "After batch window & commitment", amount: "$8,850", widthPct: 48, tone: "bg-emerald-500" },
] as const;

export function SampleReportPreview() {
  return (
    <SectionContainer
      id="sample-report"
      eyebrow="Report Preview"
      title="Clear unit economics, structured for engineering review"
      description="Preview how TokenWise organizes baseline spend, lever-by-lever reductions, and workload recommendations."
      headerAction={
        <Badge variant="illustrative">Illustrative Sample Data</Badge>
      }
    >
      <div
        role="note"
        aria-label="Illustrative sample notice"
        className="mb-6 flex flex-col gap-2 rounded-xl border border-amber-500/35 bg-amber-500/8 px-4 py-3.5 text-sm text-amber-100 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-2.5 sm:items-center">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-300 sm:mt-0"
            aria-hidden="true"
          />
          <p>
            <strong>Illustrative Sample Report:</strong> The numbers below
            demonstrate report layout only and do not represent live provider
            quotes or real customer accounts.
          </p>
        </div>
        <LinkButton
          href="/analyze"
          variant="outline"
          size="sm"
          className="shrink-0 border-amber-400/40 text-amber-100 hover:bg-amber-500/15"
        >
          Analyze my LLM costs
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </LinkButton>
      </div>

      <Card elevated className="overflow-hidden">
        <div className="grid gap-px bg-slate-800 sm:grid-cols-3">
          <div className="bg-[#0b1224] p-5 sm:p-6">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Sample Baseline Spend
            </p>
            <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-100 sm:text-3xl">
              $18,400/mo
            </p>
            <p className="mt-1 text-xs text-slate-500">
              3 sample workloads &middot; Illustrative
            </p>
          </div>
          <div className="bg-[#0b1224] p-5 sm:p-6">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Sample Optimized Spend
            </p>
            <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-blue-300 sm:text-3xl">
              $8,850/mo
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Quality-tier constrained target
            </p>
          </div>
          <div className="bg-[#0b1224] p-5 sm:p-6">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Sample Net Reduction
            </p>
            <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-emerald-400 sm:text-3xl">
              $9,550/mo
            </p>
            <p className="mt-1 text-xs text-emerald-400/90">
              51.9% illustrative reduction
            </p>
          </div>
        </div>

        <CardContent className="space-y-8 p-5 sm:p-6">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              Cumulative Spend Reduction Waterfall (Illustrative)
            </h3>
            <div className="mt-4 space-y-3.5">
              {SAMPLE_LEVER_BARS.map((bar) => (
                <div key={bar.label}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-slate-300">{bar.label}</span>
                    <span className="font-mono font-semibold tabular-nums text-slate-100">
                      {bar.amount}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full rounded-full ${bar.tone}`}
                      style={{ width: `${bar.widthPct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                  <th className="py-3 pr-4 font-medium">Sample Workload</th>
                  <th className="px-4 py-3 font-medium">Current Tier</th>
                  <th className="px-4 py-3 font-medium">Primary Lever</th>
                  <th className="px-4 py-3 text-right font-medium">Baseline</th>
                  <th className="pl-4 py-3 text-right font-medium">Optimized</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {SAMPLE_WORKLOAD_ROWS.map((row) => (
                  <tr key={row.workload} className="text-slate-200">
                    <td className="py-3.5 pr-4 font-medium text-slate-100">
                      {row.workload}
                    </td>
                    <td className="px-4 py-3.5 text-slate-400">
                      {row.baselineModel}
                    </td>
                    <td className="px-4 py-3.5 text-slate-300">
                      {row.recommendedLever}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono tabular-nums text-slate-300">
                      {row.baselineMonthly}
                    </td>
                    <td className="pl-4 py-3.5 text-right font-mono font-semibold tabular-nums text-emerald-400">
                      {row.optimizedMonthly}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </SectionContainer>
  );
}

