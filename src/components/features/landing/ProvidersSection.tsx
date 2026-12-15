import { Badge } from "@/components/shared/Badge";
import { Card, CardContent } from "@/components/shared/Card";
import { SectionContainer } from "@/components/shared/SectionContainer";

const PROVIDERS = [
  {
    name: "OpenAI",
    scope: "Standard tokens, auto Prompt Caching, and 50% off Batch API tiers",
    status: "Verified registry (2026-12-11)",
  },
  {
    name: "Anthropic",
    scope: "Messages API, 5m/1h Cache Write & Read, and Message Batches",
    status: "Verified registry (2026-12-11)",
  },
  {
    name: "Google Gemini",
    scope: "Paid-tier rates, Implicit/Explicit Caching, and Batch inference",
    status: "Verified registry (2026-12-11)",
  },
  {
    name: "Mistral",
    scope: "Large, Small & Ministral 3 USD rates, auto prefix caching, and Batch API",
    status: "Verified registry (2026-12-11)",
  },
  {
    name: "DeepSeek",
    scope: "Peak vs. Off-Peak UTC windows and automated prefix caching",
    status: "Verified registry (2026-12-11)",
  },
  {
    name: "Groq (Hosted Open-Weight)",
    scope: "Open-weight GPT-OSS & Qwen models with caching/batch conflict guards",
    status: "Verified registry (2026-12-11)",
  },
] as const;

export function ProvidersSection() {
  return (
    <SectionContainer
      id="providers"
      eyebrow="Supported Providers"
      title="Compare workloads across six verified model providers"
      description="TokenWise models multi-provider traffic in a single deterministic registry backed by official pricing pages so teams avoid vendor blind spots and stale spreadsheet conversions."
    >
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
                <Badge variant="accent">{provider.status}</Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </SectionContainer>
  );
}
