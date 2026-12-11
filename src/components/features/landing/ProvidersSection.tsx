import { Badge } from "@/components/shared/Badge";
import { Card, CardContent } from "@/components/shared/Card";
import { SectionContainer } from "@/components/shared/SectionContainer";

const PROVIDERS = [
  {
    name: "OpenAI",
    scope: "Standard, Prompt Caching, Batch API, Provisioned Tiers",
    status: "Registry planned Phase 4",
  },
  {
    name: "Anthropic",
    scope: "Messages API, Cache Write/Read, Message Batches",
    status: "Registry planned Phase 4",
  },
  {
    name: "Google Gemini",
    scope: "Standard Tokens, Context Caching, Batch Inference",
    status: "Registry planned Phase 4",
  },
  {
    name: "Custom / Other APIs",
    scope: "User-supplied token rates for OSS or dedicated endpoints",
    status: "Supported in schema",
  },
] as const;

export function ProvidersSection() {
  return (
    <SectionContainer
      id="providers"
      eyebrow="Supported Providers"
      title="Compare workloads across major foundation model providers"
      description="TokenWise models multi-provider traffic in a single deterministic registry so teams avoid vendor blind spots and stale spreadsheet conversions."
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {PROVIDERS.map((provider) => (
          <Card key={provider.name}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-slate-50">
                  {provider.name}
                </h3>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                {provider.scope}
              </p>
              <div className="mt-4">
                <Badge variant="neutral">{provider.status}</Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </SectionContainer>
  );
}

