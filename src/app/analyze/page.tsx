import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { WorkloadWorkspace } from "@/components/features/workload/WorkloadWorkspace";
import { AppShell } from "@/components/shared/AppShell";
import { LinkButton } from "@/components/shared/Button";
import { SectionContainer } from "@/components/shared/SectionContainer";

export const metadata: Metadata = {
  title: "Configure LLM Workloads",
  description:
    "Add, edit, and persist multi-provider LLM workload configurations in TokenWise.",
};

export default function AnalyzePage() {
  return (
    <AppShell>
      <SectionContainer
        className="border-b-0 py-10 sm:py-14"
        eyebrow="Workload Configuration"
        headingAs="h1"
        title="Configure your LLM workloads"
        description="Add each production endpoint, pipeline, or batch job below. Your workload lines persist automatically in browser storage as you work."
        headerAction={
          <LinkButton href="/" variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to overview
          </LinkButton>
        }
      >
        <WorkloadWorkspace />
      </SectionContainer>
    </AppShell>
  );
}
