import { AlertTriangle, Clock, Layers, Repeat } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/shared/Card";
import { SectionContainer } from "@/components/shared/SectionContainer";

const PROBLEM_DRIVERS = [
  {
    icon: AlertTriangle,
    title: "Frontier models on routine tasks",
    description:
      "Teams default every endpoint—classification, extraction, summarization—to flagship reasoning models, paying frontier per-token rates where balanced or efficient tiers meet the same accuracy bar.",
  },
  {
    icon: Repeat,
    title: "Uncached system prompts & context",
    description:
      "Multi-kilobyte policy instructions, tool schemas, and reference docs are re-billed at full input token rates on every call instead of leveraging provider prompt caching.",
  },
  {
    icon: Clock,
    title: "Synchronous pricing for async work",
    description:
      "Nightly evaluations, document indexing, and bulk enrichment run over real-time endpoints even when a 24-hour batch SLA qualifies for significant provider discounts.",
  },
  {
    icon: Layers,
    title: "Opaque multi-provider unit costs",
    description:
      "Comparing token rates, caching rules, batch windows, and committed capacity across OpenAI, Anthropic, and Google in spreadsheets leads to stale assumptions and missed savings.",
  },
] as const;

export function ProblemSection() {
  return (
    <SectionContainer
      id="problem"
      eyebrow="The Cost Problem"
      title="Most LLM bills inflate from architecture defaults, not token demand"
      description="Shipping fast with a single flagship model works for prototypes. At production scale, unsegmented traffic quietly multiplies your monthly inference spend."
    >
      <div className="grid gap-6 md:grid-cols-2">
        {PROBLEM_DRIVERS.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title}>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-blue-400">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <CardTitle>{item.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-slate-300">
                  {item.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </SectionContainer>
  );
}

