import { Calculator, FileInput, LineChart } from "lucide-react";
import { Card, CardContent } from "@/components/shared/Card";
import { SectionContainer } from "@/components/shared/SectionContainer";

const PROCESS_STEPS = [
  {
    step: "01",
    icon: FileInput,
    title: "Capture your workload profile",
    description:
      "Describe your endpoints in plain English or enter structured provider, model, request volume, token ratios, and latency requirements directly.",
    detail: "Validated via strict Zod schemas with full manual override.",
  },
  {
    step: "02",
    icon: Calculator,
    title: "Evaluate against deterministic pricing",
    description:
      "Our isolated calculation engine maps your workload against documented provider pricing tables and quality-tier constraints—never LLM guesswork.",
    detail: "Prevents double-counted discounts across overlapping levers.",
  },
  {
    step: "03",
    icon: LineChart,
    title: "Review & share your savings plan",
    description:
      "Inspect per-lever cost reductions, trade-offs, and target model recommendations, then export or share a read-only optimization report with your team.",
    detail: "Actionable engineering roadmap ready for architecture review.",
  },
] as const;

export function HowItWorksSection() {
  return (
    <SectionContainer
      id="how-it-works"
      eyebrow="How It Works"
      title="Plain-English intake meets deterministic financial modeling"
      description="TokenWise separates natural-language convenience from financial math so every dollar and percentage in your report is auditable."
    >
      <div className="grid gap-6 lg:grid-cols-3">
        {PROCESS_STEPS.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.step} elevated className="flex flex-col">
              <CardContent className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold tracking-widest text-blue-400">
                    STEP {item.step}
                  </span>
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/10 text-blue-400">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold tracking-tight text-slate-50">
                  {item.title}
                </h3>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-300">
                  {item.description}
                </p>
                <p className="mt-5 border-t border-slate-800 pt-4 text-xs text-slate-400">
                  {item.detail}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </SectionContainer>
  );
}

