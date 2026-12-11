import { Lock, Server, ShieldAlert, Terminal } from "lucide-react";
import { Card, CardContent } from "@/components/shared/Card";
import { SectionContainer } from "@/components/shared/SectionContainer";

const SECURITY_CONTROLS = [
  {
    icon: Lock,
    title: "No production prompt ingestion required",
    description:
      "Analyze spend using volume, token ratios, and workload descriptions—never paste sensitive customer payloads or API keys.",
  },
  {
    icon: Server,
    title: "Strict server-only credential boundaries",
    description:
      "LLM extraction keys, Supabase service-role credentials, and email tokens reside exclusively on the server and are never bundled into browser code.",
  },
  {
    icon: Terminal,
    title: "Zod-validated AI intake & manual fallback",
    description:
      "Plain-English extraction outputs are parsed through strict Zod schemas, bounded by rate limits and daily budgets, and fall back to manual input on error.",
  },
  {
    icon: ShieldAlert,
    title: "Zero LLM involvement in financial math",
    description:
      "AI never calculates savings, invents model prices, or overrides documented pricing registries. Every cost output is deterministic.",
  },
] as const;

export function SecuritySection() {
  return (
    <SectionContainer
      id="security"
      eyebrow="Privacy & Security"
      title="Engineered for FinOps trust and strict data boundaries"
      description="TokenWise separates natural-language convenience from deterministic pricing calculations and isolates every sensitive operation behind server-side routes."
    >
      <div className="grid gap-5 md:grid-cols-2">
        {SECURITY_CONTROLS.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title}>
              <CardContent className="flex items-start gap-4 p-6">
                <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/10 text-blue-400">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base font-semibold text-slate-50">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                    {item.description}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </SectionContainer>
  );
}

