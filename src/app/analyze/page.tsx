import type { Metadata } from "next";
import { ArrowLeft, FileText, SlidersHorizontal } from "lucide-react";
import { AppShell } from "@/components/shared/AppShell";
import { Badge } from "@/components/shared/Badge";
import { LinkButton } from "@/components/shared/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/shared/Card";
import { SectionContainer } from "@/components/shared/SectionContainer";

export const metadata: Metadata = {
  title: "Analyze LLM Workload",
  description:
    "TokenWise workload configuration and deterministic cost optimization intake workspace.",
};

export default function AnalyzePlaceholderPage() {
  return (
    <AppShell>
      <SectionContainer
        className="border-b-0"
        eyebrow="Analysis Workspace"
        headingAs="h1"
        title="Workload intake is scheduled for Phases 2–5"
        description="This route anchors the TokenWise analysis flow. Interactive workload configuration, plain-English extraction, verified pricing lookup, and deterministic cost calculations are intentionally not enabled yet."
        headerAction={
          <LinkButton href="/" variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to overview
          </LinkButton>
        }
      >
        <div className="mb-8 rounded-xl border border-amber-500/35 bg-amber-500/8 p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="illustrative">Phase 1 Shell Route</Badge>
            <p className="text-sm text-slate-200">
              No synthetic calculations, AI calls, or database writes execute on
              this page yet.
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card elevated>
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/10 text-blue-400">
                  <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
                </span>
                <Badge variant="neutral">Planned: Phase 2</Badge>
              </div>
              <CardTitle className="mt-4">
                Structured Workload Configuration
              </CardTitle>
              <CardDescription>
                Configure providers, models, daily request volume, input/output
                token averages, cacheable prompt share, latency sensitivity, and
                quality-tier requirements with Zod validation.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-slate-300">
                <li>&bull; Multi-provider workload line items</li>
                <li>&bull; Local draft persistence across refreshes</li>
                <li>&bull; Always available as a deterministic manual path</li>
              </ul>
            </CardContent>
          </Card>

          <Card elevated>
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/10 text-blue-400">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </span>
                <Badge variant="neutral">Planned: Phase 3</Badge>
              </div>
              <CardTitle className="mt-4">
                Plain-English AI Workload Intake
              </CardTitle>
              <CardDescription>
                Paste an engineering description of your LLM usage and extract
                structured parameters via a rate-limited, budget-capped
                server-side LLM route.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-slate-300">
                <li>&bull; Strict Zod schema validation on extracted JSON</li>
                <li>&bull; Never computes prices or overrides pricing tables</li>
                <li>&bull; Automatic fallback to manual configuration</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <LinkButton href="/#sample-report" variant="secondary" size="md">
            View illustrative sample report
          </LinkButton>
          <LinkButton href="/#capabilities" variant="ghost" size="md">
            Review optimization levers
          </LinkButton>
        </div>
      </SectionContainer>
    </AppShell>
  );
}
