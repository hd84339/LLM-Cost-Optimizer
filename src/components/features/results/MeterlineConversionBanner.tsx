"use client";

import { useState, type FormEvent } from "react";
import { Bell, CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import { Badge } from "@/components/shared/Badge";
import { Button, LinkButton } from "@/components/shared/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/shared/Card";
import { FieldError, Input, Label } from "@/components/shared/FormControls";
import { formatUsd } from "@/components/features/results/ResultsMetricsGrid";
import type { PortfolioOptimizationSummary } from "@/lib/cost-engine/types";
import { priceDropAlertSchema } from "@/lib/validation/lead";

interface MeterlineConversionBannerProps {
  readonly summary: PortfolioOptimizationSummary;
  readonly includeMeterline: boolean;
  readonly savedReportSlug?: string | null;
}

export function MeterlineConversionBanner({
  summary,
  includeMeterline,
  savedReportSlug = null,
}: MeterlineConversionBannerProps) {
  const effectiveMonthlySavings = includeMeterline
    ? summary.monthlyTotalSavingsWithMeterlineUsd
    : summary.monthlyDirectSavingsUsd;

  const primaryWorkload = summary.workloads[0];

  const [alertEmail, setAlertEmail] = useState("");
  const [alertError, setAlertError] = useState<string | null>(null);
  const [alertSubmitting, setAlertSubmitting] = useState(false);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);

  async function handleAlertSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAlertError(null);
    setAlertMessage(null);

    const parsed = priceDropAlertSchema.safeParse({
      email: alertEmail,
      provider: primaryWorkload?.currentProvider ?? "",
      modelId: primaryWorkload?.currentModelId ?? "",
      reportSlug: savedReportSlug ?? "",
    });

    if (!parsed.success) {
      setAlertError(
        parsed.error.issues[0]?.message ?? "Enter a valid email address.",
      );
      return;
    }

    setAlertSubmitting(true);
    try {
      const response = await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const payload = (await response.json()) as {
        error?: string;
        message?: string;
      };

      if (!response.ok) {
        setAlertError(
          payload.error ?? "Unable to subscribe to price-drop alerts.",
        );
        return;
      }

      setAlertMessage(
        payload.message ??
          "Subscribed to model pricing and benchmark updates.",
      );
      setAlertEmail("");
    } catch {
      setAlertError("Network error while saving alert subscription.");
    } finally {
      setAlertSubmitting(false);
    }
  }

  if (effectiveMonthlySavings > 1000) {
    return (
      <Card
        elevated
        className="border-blue-500/40 bg-gradient-to-br from-blue-950/50 via-[#0b1224] to-[#081020]"
      >
        <CardContent className="flex flex-col justify-between gap-6 p-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="accent">High-Impact Savings Opportunity</Badge>
              <Badge variant="illustrative">
                Assumed 20% committed tier
              </Badge>
            </div>
            <h2 className="text-xl font-semibold tracking-tight text-slate-50">
              Capture{" "}
              <span className="font-mono text-emerald-400">
                {formatUsd(effectiveMonthlySavings)}/mo
              </span>{" "}
              — plus Meterline committed-use capacity
            </h2>
            <p className="text-sm leading-relaxed text-slate-300">
              At your token volume, Meterline can pool committed-use API
              capacity across providers to capture an estimated additional{" "}
              <span className="font-mono font-medium text-slate-100">
                {formatUsd(summary.levers.meterlineCommittedUsd)}/mo
              </span>{" "}
              (modeled using the assignment&apos;s flat 20% committed-capacity
              assumption on eligible remaining spend, not a binding commercial
              quote).
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col">
            <LinkButton href="#save-report-lead-form" variant="primary" size="md">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Save report &amp; share with team
            </LinkButton>
            <LinkButton href="/analyze" variant="outline" size="sm">
              Adjust workloads
            </LinkButton>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (effectiveMonthlySavings < 50 && summary.pricedWorkloadCount > 0) {
    return (
      <Card elevated className="border-slate-700/90">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="success">Already Efficient</Badge>
            <Badge variant="neutral">Honest Assessment</Badge>
          </div>
          <CardTitle className="mt-2">
            Your workloads are already close to cost-optimal
          </CardTitle>
          <CardDescription>
            Estimated monthly savings are{" "}
            <span className="font-mono font-medium text-slate-200">
              {formatUsd(effectiveMonthlySavings)}/mo
            </span>
            . TokenWise will not manufacture artificial discounts when your
            current models and settings are already well-matched to your quality
            tier.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-xl border border-slate-800 bg-[#060b18]/80 p-4">
            <div className="flex items-start gap-3">
              <Bell
                className="mt-0.5 h-5 w-5 shrink-0 text-blue-400"
                aria-hidden="true"
              />
              <div className="w-full space-y-3">
                <div>
                  <h3 className="text-sm font-semibold text-slate-100">
                    Get notified when provider prices drop
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Sign up for price-drop alerts on{" "}
                    {primaryWorkload
                      ? `${primaryWorkload.currentProviderName} (${primaryWorkload.currentModelName})`
                      : "your configured models"}{" "}
                    when new smaller models or pricing cuts go live.
                  </p>
                </div>

                <form
                  onSubmit={handleAlertSubmit}
                  className="flex flex-col gap-2.5 sm:flex-row sm:items-start"
                  noValidate
                >
                  <div className="flex-1">
                    <Label htmlFor="price-drop-email" className="sr-only">
                      Work email for price-drop alerts
                    </Label>
                    <Input
                      id="price-drop-email"
                      type="email"
                      placeholder="you@company.com"
                      value={alertEmail}
                      onChange={(event) => setAlertEmail(event.target.value)}
                      disabled={alertSubmitting}
                      aria-invalid={alertError ? "true" : "false"}
                    />
                    <FieldError message={alertError ?? undefined} />
                  </div>
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    disabled={alertSubmitting}
                  >
                    {alertSubmitting ? "Subscribing..." : "Notify me on price drops"}
                  </Button>
                </form>

                {alertMessage && (
                  <p
                    role="status"
                    className="flex items-center gap-2 text-xs font-medium text-emerald-300"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{alertMessage}</span>
                  </p>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card elevated className="border-slate-800">
      <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <ShieldCheck
            className="mt-0.5 h-5 w-5 shrink-0 text-blue-400"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-semibold text-slate-100">
              Sequential deterministic optimization applied
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
              Every optimization lever is calculated on remaining spend after the
              previous step so caching, batch, and routing savings never
              double-count. The optional 20% Meterline committed-capacity tier is
              marked clearly as an assignment assumption.
            </p>
          </div>
        </div>
        <LinkButton
          href="#save-report-lead-form"
          variant="secondary"
          size="sm"
          className="shrink-0"
        >
          Save &amp; share report
        </LinkButton>
      </CardContent>
    </Card>
  );
}
