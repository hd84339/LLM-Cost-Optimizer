import { NextResponse } from "next/server";
import { calculatePortfolioOptimization } from "@/lib/cost-engine/calculator";
import {
  saveReportWithLead,
  updateLeadEmailStatus,
} from "@/lib/db/reports-repository";
import { sendReportConfirmationEmail } from "@/lib/email/resend-client";
import { checkAndConsumeRateLimit } from "@/lib/security/ai-guardrails";
import { getPublicEnv, getServerEnv } from "@/lib/security/env-guard";
import { createReportRequestSchema } from "@/lib/validation/lead";

function getClientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return `lead:${forwarded.split(",")[0]?.trim() || "unknown"}`;
  }
  const realIp = request.headers.get("x-real-ip");
  return `lead:${realIp?.trim() || "local-client"}`;
}

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON.", code: "INVALID_JSON" },
      { status: 400 },
    );
  }

  const env = getServerEnv();
  const publicEnv = getPublicEnv();

  const rateLimit = checkAndConsumeRateLimit({
    clientKey: getClientKey(request),
    windowSeconds: env.RATE_LIMIT_WINDOW_SECONDS,
    maxRequests: env.RATE_LIMIT_MAX_REQUESTS,
  });

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `Too many requests. Please wait ${rateLimit.retryAfterSeconds}s before trying again.`,
        code: "RATE_LIMITED",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      },
    );
  }

  const parsed = createReportRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ??
          "Please verify your email and workload inputs.",
        code: "VALIDATION_ERROR",
      },
      { status: 400 },
    );
  }

  const {
    email,
    companyName,
    role,
    monthlySpendBand,
    title,
    includeMeterlineDiscount,
    workloads,
  } = parsed.data;

  // Recompute deterministically on the server to prevent tampered client figures.
  const summary = calculatePortfolioOptimization(workloads, {
    includeMeterlineDiscount,
  });

  try {
    const saved = await saveReportWithLead({
      title,
      includeMeterlineDiscount,
      workloads,
      summary,
      lead: {
        email,
        companyName: companyName || undefined,
        role: role || undefined,
        monthlySpendBand: monthlySpendBand || undefined,
      },
    });

    const baseUrl = publicEnv.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
    const reportPath = `/report/${saved.publicSlug}`;
    const reportUrl = `${baseUrl}${reportPath}`;

    const optimizedMonthly = includeMeterlineDiscount
      ? summary.optimizedWithMeterlineUsd
      : summary.optimizedBeforeMeterlineUsd;
    const monthlySavings = includeMeterlineDiscount
      ? summary.monthlyTotalSavingsWithMeterlineUsd
      : summary.monthlyDirectSavingsUsd;
    const annualSavings = includeMeterlineDiscount
      ? summary.annualTotalSavingsWithMeterlineUsd
      : summary.annualDirectSavingsUsd;

    const emailResult = await sendReportConfirmationEmail({
      toEmail: email,
      reportUrl,
      baselineMonthlyUsd: summary.baselineMonthlyCostUsd,
      optimizedMonthlyUsd: optimizedMonthly,
      monthlySavingsUsd: monthlySavings,
      annualSavingsUsd: annualSavings,
      env,
    });

    await updateLeadEmailStatus({
      reportId: saved.reportId,
      deliveryStatus: emailResult.status,
    });

    return NextResponse.json(
      {
        publicSlug: saved.publicSlug,
        reportPath,
        reportUrl,
        storageMode: saved.storageMode,
        emailStatus: emailResult.status,
        emailSent: emailResult.sent,
        emailMessage: emailResult.message,
      },
      { status: 201 },
    );
  } catch {
    console.error("[reports-create]", "PERSISTENCE_FAILED");
    return NextResponse.json(
      {
        error: "Unable to save report right now. Please try again shortly.",
        code: "PERSISTENCE_ERROR",
      },
      { status: 500 },
    );
  }
}
