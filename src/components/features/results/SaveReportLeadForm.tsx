"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  Mail,
  Share2,
} from "lucide-react";
import { Badge } from "@/components/shared/Badge";
import { Button, LinkButton } from "@/components/shared/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/shared/Card";
import {
  FieldError,
  Input,
  Label,
  Select,
} from "@/components/shared/FormControls";
import {
  leadCaptureFormSchema,
  SPEND_BAND_OPTIONS,
  type LeadCaptureFormValues,
} from "@/lib/validation/lead";
import type { WorkloadLine } from "@/types";

interface SaveReportLeadFormProps {
  readonly workloads: readonly WorkloadLine[];
  readonly includeMeterlineDiscount: boolean;
  readonly onReportCreated?: (slug: string) => void;
}

interface CreatedReportResponse {
  readonly publicSlug: string;
  readonly reportPath: string;
  readonly reportUrl: string;
  readonly storageMode: "supabase" | "local_ephemeral";
  readonly emailStatus: "sent" | "not_configured" | "failed";
  readonly emailSent: boolean;
  readonly emailMessage: string;
}

export function SaveReportLeadForm({
  workloads,
  includeMeterlineDiscount,
  onReportCreated,
}: SaveReportLeadFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [createdReport, setCreatedReport] =
    useState<CreatedReportResponse | null>(null);
  const [copied, setCopied] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LeadCaptureFormValues>({
    resolver: zodResolver(leadCaptureFormSchema),
    defaultValues: {
      email: "",
      companyName: "",
      role: "",
      monthlySpendBand: "",
    },
  });

  async function onSubmit(values: LeadCaptureFormValues) {
    setServerError(null);
    setCopied(false);

    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          includeMeterlineDiscount,
          workloads,
        }),
      });

      const payload = (await response.json()) as
        | (CreatedReportResponse & { error?: never })
        | { error?: string };

      if (!response.ok || !("publicSlug" in payload)) {
        setServerError(
          "error" in payload && payload.error
            ? payload.error
            : "Could not save report right now. Please try again.",
        );
        return;
      }

      setCreatedReport(payload);
      onReportCreated?.(payload.publicSlug);
    } catch {
      setServerError("Network error while saving your report. Please retry.");
    }
  }

  async function handleCopyUrl() {
    if (!createdReport || typeof navigator === "undefined") {
      return;
    }

    const fullUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${createdReport.reportPath}`
        : createdReport.reportUrl;

    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Card id="save-report-lead-form" elevated className="scroll-mt-24">
      <CardHeader className="border-b border-slate-800/80 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="accent">Shareable Public Report</Badge>
          <Badge variant="neutral">Privacy Protected</Badge>
        </div>
        <CardTitle className="mt-2">
          Save &amp; share your optimization report
        </CardTitle>
        <CardDescription>
          Enter your work email to persist a permanent public report link and
          receive a copy by email. Your email address and company details are
          kept private and never displayed on the public report page.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-5 sm:p-6">
        {createdReport ? (
          <div className="space-y-5" role="status">
            <div className="flex items-start gap-3 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4">
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-emerald-100">
                  Optimization report generated
                </p>
                <p className="text-xs leading-relaxed text-emerald-200/90">
                  {createdReport.emailMessage}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#060b18] p-4">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Public shareable URL
              </p>
              <p className="mt-1.5 break-all font-mono text-sm text-blue-300">
                {createdReport.reportPath}
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <LinkButton
                  href={createdReport.reportPath}
                  variant="primary"
                  size="sm"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  Open public report
                </LinkButton>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleCopyUrl}
                >
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  {copied ? "Copied link" : "Copy share link"}
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>
                Storage mode:{" "}
                <code className="text-slate-200">
                  {createdReport.storageMode}
                </code>
              </span>
              <span aria-hidden="true">&middot;</span>
              <span>
                Email delivery:{" "}
                <code className="text-slate-200">
                  {createdReport.emailStatus}
                </code>
              </span>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4"
            noValidate
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="lead-email">
                  Work email <span className="text-rose-400">*</span>
                </Label>
                <Input
                  id="lead-email"
                  type="email"
                  autoComplete="email"
                  placeholder="eng-lead@company.com"
                  {...register("email")}
                  aria-invalid={errors.email ? "true" : "false"}
                  className="mt-1.5"
                />
                <FieldError message={errors.email?.message} />
              </div>

              <div>
                <Label htmlFor="lead-company">Company (optional)</Label>
                <Input
                  id="lead-company"
                  type="text"
                  autoComplete="organization"
                  placeholder="Acme AI"
                  {...register("companyName")}
                  aria-invalid={errors.companyName ? "true" : "false"}
                  className="mt-1.5"
                />
                <FieldError message={errors.companyName?.message} />
              </div>

              <div>
                <Label htmlFor="lead-role">Role (optional)</Label>
                <Input
                  id="lead-role"
                  type="text"
                  autoComplete="organization-title"
                  placeholder="Staff Engineer, CTO, PM"
                  {...register("role")}
                  aria-invalid={errors.role ? "true" : "false"}
                  className="mt-1.5"
                />
                <FieldError message={errors.role?.message} />
              </div>

              <div className="sm:col-span-2">
                <Label htmlFor="lead-spend-band">
                  Monthly LLM API spend band (optional)
                </Label>
                <Select
                  id="lead-spend-band"
                  {...register("monthlySpendBand")}
                  aria-invalid={errors.monthlySpendBand ? "true" : "false"}
                  className="mt-1.5"
                >
                  <option value="">Prefer not to say</option>
                  {SPEND_BAND_OPTIONS.map((band) => (
                    <option key={band} value={band}>
                      {band}
                    </option>
                  ))}
                </Select>
                <FieldError message={errors.monthlySpendBand?.message} />
              </div>
            </div>

            {serverError && (
              <div
                role="alert"
                className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-200"
              >
                {serverError}
              </div>
            )}

            <div className="flex flex-col justify-between gap-3 border-t border-slate-800/80 pt-4 sm:flex-row sm:items-center">
              <p className="flex items-center gap-2 text-xs text-slate-400">
                <Mail className="h-4 w-4 text-slate-500" aria-hidden="true" />
                Public links omit your email, company name, and role.
              </p>
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={isSubmitting || workloads.length === 0}
              >
                <Share2 className="h-4 w-4" aria-hidden="true" />
                {isSubmitting ? "Creating report..." : "Generate shareable report"}
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
