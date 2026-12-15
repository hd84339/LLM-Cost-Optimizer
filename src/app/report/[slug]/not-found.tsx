import { AlertTriangle, ArrowLeft } from "lucide-react";
import { AppShell } from "@/components/shared/AppShell";
import { LinkButton } from "@/components/shared/Button";
import { Card, CardContent } from "@/components/shared/Card";
import { SectionContainer } from "@/components/shared/SectionContainer";

export default function ReportNotFound() {
  return (
    <AppShell>
      <SectionContainer
        className="border-b-0 py-14"
        eyebrow="Report Not Found"
        headingAs="h1"
        title="Optimization report unavailable"
        description="This report link is invalid, malformed, or no longer exists."
      >
        <Card elevated>
          <CardContent className="p-8 text-center">
            <AlertTriangle
              className="mx-auto h-8 w-8 text-amber-400"
              aria-hidden="true"
            />
            <h2 className="mt-4 text-lg font-semibold text-slate-100">
              Could not locate this public report
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
              Double-check the report URL or configure your own LLM workloads to
              generate a fresh deterministic cost optimization report.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <LinkButton href="/analyze" variant="primary" size="md">
                Configure workloads
              </LinkButton>
              <LinkButton href="/" variant="outline" size="md">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to home
              </LinkButton>
            </div>
          </CardContent>
        </Card>
      </SectionContainer>
    </AppShell>
  );
}
