import { ImageResponse } from "next/og";
import { getPublicReportBySlug } from "@/lib/db/reports-repository";

export const runtime = "nodejs";
export const alt = "TokenWise LLM Cost Optimization Report";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

function formatUsdCompact(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount > 0 && amount < 10 ? 2 : 0,
  }).format(amount);
}

interface OgImageProps {
  readonly params: Promise<{ slug: string }>;
}

export default async function ReportOpenGraphImage({ params }: OgImageProps) {
  const { slug } = await params;
  const report = await getPublicReportBySlug(slug);

  if (!report) {
    return new ImageResponse(
      (
        <div
          style={{
            height: "100%",
            width: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundColor: "#060b18",
            color: "#f8fafc",
            padding: "64px",
            fontFamily: "sans-serif",
          }}
        >
          <div style={{ fontSize: 28, fontWeight: 700, color: "#60a5fa" }}>
            TokenWise
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ fontSize: 52, fontWeight: 700 }}>
              LLM Cost Optimization Report
            </div>
            <div style={{ fontSize: 26, color: "#94a3b8" }}>
              Optimize your AI spend. Keep your intelligence.
            </div>
          </div>
          <div style={{ fontSize: 20, color: "#64748b" }}>
            Verified deterministic cost intelligence
          </div>
        </div>
      ),
      { ...size },
    );
  }

  const { summary, includeMeterlineDiscount } = report;
  const optimizedMonthly = includeMeterlineDiscount
    ? summary.optimizedWithMeterlineUsd
    : summary.optimizedBeforeMeterlineUsd;
  const monthlySavings = includeMeterlineDiscount
    ? summary.monthlyTotalSavingsWithMeterlineUsd
    : summary.monthlyDirectSavingsUsd;
  const annualSavings = includeMeterlineDiscount
    ? summary.annualTotalSavingsWithMeterlineUsd
    : summary.annualDirectSavingsUsd;
  const savingsPct = includeMeterlineDiscount
    ? summary.totalSavingsPctWithMeterline
    : summary.directSavingsPct;

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#060b18",
          color: "#f8fafc",
          padding: "56px 64px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ fontSize: 28, fontWeight: 700, color: "#60a5fa" }}>
            TokenWise &middot; Cost Optimization Report
          </div>
          <div
            style={{
              fontSize: 20,
              color: "#cbd5e1",
              backgroundColor: "#0f172a",
              border: "1px solid #334155",
              borderRadius: 12,
              padding: "8px 16px",
            }}
          >
            {summary.workloadCount} workload
            {summary.workloadCount === 1 ? "" : "s"} audited
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ fontSize: 44, fontWeight: 700, lineHeight: 1.15 }}>
            {report.title}
          </div>
          <div style={{ fontSize: 24, color: "#94a3b8" }}>
            Deterministic provider pricing &amp; quality-tier analysis
          </div>
        </div>

        <div style={{ display: "flex", gap: 24 }}>
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              backgroundColor: "#0b1224",
              border: "1px solid #1e293b",
              borderRadius: 16,
              padding: "24px",
            }}
          >
            <div style={{ fontSize: 18, color: "#94a3b8" }}>
              CURRENT MONTHLY
            </div>
            <div
              style={{
                fontSize: 40,
                fontWeight: 700,
                marginTop: 8,
                color: "#f8fafc",
              }}
            >
              {formatUsdCompact(summary.baselineMonthlyCostUsd)}
            </div>
          </div>

          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              backgroundColor: "#0b1224",
              border: "1px solid #1e293b",
              borderRadius: 16,
              padding: "24px",
            }}
          >
            <div style={{ fontSize: 18, color: "#94a3b8" }}>
              OPTIMIZED MONTHLY
            </div>
            <div
              style={{
                fontSize: 40,
                fontWeight: 700,
                marginTop: 8,
                color: "#60a5fa",
              }}
            >
              {formatUsdCompact(optimizedMonthly)}
            </div>
          </div>

          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              backgroundColor: "#0b1224",
              border: "1px solid #065f46",
              borderRadius: 16,
              padding: "24px",
            }}
          >
            <div style={{ fontSize: 18, color: "#a7f3d0" }}>
              MONTHLY SAVINGS ({savingsPct.toFixed(1)}%)
            </div>
            <div
              style={{
                fontSize: 40,
                fontWeight: 700,
                marginTop: 8,
                color: "#34d399",
              }}
            >
              {formatUsdCompact(monthlySavings)}
            </div>
            <div style={{ fontSize: 18, color: "#94a3b8", marginTop: 6 }}>
              {formatUsdCompact(annualSavings)}/yr projected
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
