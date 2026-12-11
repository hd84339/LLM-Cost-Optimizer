import {
  ArrowDownRight,
  DatabaseZap,
  GitBranch,
  Layers3,
  Timer,
} from "lucide-react";
import { Card, CardContent } from "@/components/shared/Card";
import { SectionContainer } from "@/components/shared/SectionContainer";

const CAPABILITIES = [
  {
    icon: ArrowDownRight,
    name: "Model downgrade",
    tag: "Quality-tier constrained",
    description:
      "Identifies workloads running on frontier models whose complexity and output constraints fit documented balanced or efficient models without quality regressions.",
  },
  {
    icon: DatabaseZap,
    name: "Prompt caching",
    tag: "Repeated prefix reuse",
    description:
      "Quantifies savings from caching static system prompts, RAG prefixes, and shared tool definitions according to each provider's cache-read pricing rules.",
  },
  {
    icon: Timer,
    name: "Batch pricing",
    tag: "Asynchronous windows",
    description:
      "Separates latency-tolerant workloads—evaluations, nightly pipelines, and bulk extraction—to apply documented batch API discounts.",
  },
  {
    icon: GitBranch,
    name: "Intelligent routing",
    tag: "Complexity splitting",
    description:
      "Models hybrid traffic routing where routine queries resolve on fast, low-cost models while ambiguous edge cases escalate to frontier models.",
  },
  {
    icon: Layers3,
    name: "Committed capacity",
    tag: "Predictable baseline",
    description:
      "Calculates when steady baseline throughput justifies provisioned throughput or committed-spend agreements versus pure on-demand billing.",
  },
] as const;

export function CapabilitiesSection() {
  return (
    <SectionContainer
      id="capabilities"
      eyebrow="Optimization Capabilities"
      title="Five deterministic levers modeled together"
      description="TokenWise evaluates individual optimizations and guards against unrealistic stacked percentages when levers interact."
    >
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {CAPABILITIES.map((cap) => {
          const Icon = cap.icon;
          return (
            <Card key={cap.name} className="h-full">
              <CardContent className="p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-blue-400">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="rounded-md border border-slate-800 bg-[#060b18] px-2.5 py-1 text-xs font-medium text-slate-300">
                    {cap.tag}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-semibold tracking-tight text-slate-50">
                  {cap.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {cap.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </SectionContainer>
  );
}

