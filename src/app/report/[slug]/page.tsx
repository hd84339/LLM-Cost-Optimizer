import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PublicReportView } from "@/components/features/report/PublicReportView";
import { formatUsd } from "@/components/features/results/ResultsMetricsGrid";
import { AppShell } from "@/components/shared/AppShell";
import { LinkButton } from "@/components/shared/Button";
import { SectionContainer } from "@/components/shared/SectionContainer";
import { getPublicReportBySlug } from "@/lib/db/reports-repository";

export const dynamic = "force-dynamic";

interface PublicReportPageProps {
  readonly params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PublicReportPageProps): Promise<Metadata> {
  const { slug } = await params;
  const report = await getPublicReportBySlug(slug);

  if (!report) {
    return {
      title: "Report Not Found",
      description: "The requested TokenWise optimization report could not be found.",
      robots: { index: false, follow: false },
    };
  }

  const savings = report.includeMeterlineDiscount
    ? report.summary.monthlyTotalSavingsWithMeterlineUsd
    : report.summary.monthlyDirectSavingsUsd;
  const savingsPct = report.includeMeterlineDiscount
    ? report.summary.totalSavingsPctWithMeterline
    : report.summary.directSavingsPct;

  const title = `${report.title} — Save ${formatUsd(savings)}/mo`;
  const description = `Deterministic TokenWise optimization across ${report.summary.workloadCount} workload(s): reduce spend from ${formatUsd(report.summary.baselineMonthlyCostUsd)}/mo to ${formatUsd(
    report.includeMeterlineDiscount
      ? report.summary.optimizedWithMeterlineUsd
      : report.summary.optimizedBeforeMeterlineUsd,
  )}/mo (${savingsPct.toFixed(1)}% reduction).`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function PublicReportPage({
  params,
}: PublicReportPageProps) {
  const { slug } = await params;
  const report = await getPublicReportBySlug(slug);

  if (!report) {
    notFound();
  }

  return (
    <AppShell>
      <SectionContainer
        className="border-b-0 py-10 sm:py-14"
        eyebrow="Shareable Cost Report"
        headingAs="h1"
        title={report.title}
        description="Verified baseline spend, optimized spend, and model alternatives across configured LLM workloads."
        headerAction={
          <LinkButton href="/analyze" variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            New analysis
          </LinkButton>
        }
      >
        <PublicReportView report={report} />
      </SectionContainer>
    </AppShell>
  );
}
