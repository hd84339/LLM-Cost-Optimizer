import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { ResultsDashboard } from "@/components/features/results/ResultsDashboard";
import { AppShell } from "@/components/shared/AppShell";
import { LinkButton } from "@/components/shared/Button";
import { SectionContainer } from "@/components/shared/SectionContainer";

export const metadata: Metadata = {
  title: "Optimization Results",
  description:
    "Review deterministic LLM cost baselines, per-workload savings levers, model recommendations, and shareable optimization reports.",
};

export default function ResultsPage() {
  return (
    <AppShell>
      <SectionContainer
        className="border-b-0 py-10 sm:py-14"
        eyebrow="Deterministic Cost Report"
        headingAs="h1"
        title="Your LLM optimization results"
        description="Calculated deterministically from verified official provider rates and task-specific quality tiers. Toggle the assumed Meterline committed tier to compare direct vs. committed-use savings."
        headerAction={
          <LinkButton href="/analyze" variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Edit workloads
          </LinkButton>
        }
      >
        <ResultsDashboard />
      </SectionContainer>
    </AppShell>
  );
}
