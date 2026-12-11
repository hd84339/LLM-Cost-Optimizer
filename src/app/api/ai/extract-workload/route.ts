import { NextResponse } from "next/server";
import { extractWorkloadsFromDescription } from "@/lib/ai/extract-workloads";
import { LlmClientError } from "@/lib/ai/llm-client";
import {
  checkAndConsumeRateLimit,
  checkAndReserveDailyBudget,
} from "@/lib/security/ai-guardrails";
import { getServerEnv } from "@/lib/security/env-guard";
import { aiIntakeRequestSchema } from "@/lib/validation/ai-intake";

function getClientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  const realIp = request.headers.get("x-real-ip");
  return realIp?.trim() || "local-client";
}

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      {
        error: "Request body must be valid JSON.",
        code: "INVALID_JSON",
        fallbackToManual: true,
      },
      { status: 400 },
    );
  }

  const env = getServerEnv();
  const parsedBody = aiIntakeRequestSchema.safeParse(rawBody);
  if (!parsedBody.success) {
    return NextResponse.json(
      {
        error:
          parsedBody.error.issues[0]?.message ??
          "Please provide a valid plain-English workload description.",
        code: "VALIDATION_ERROR",
        fallbackToManual: true,
      },
      { status: 400 },
    );
  }

  if (parsedBody.data.description.length > env.LLM_MAX_INPUT_CHARS) {
    return NextResponse.json(
      {
        error: `Description must be ${env.LLM_MAX_INPUT_CHARS.toLocaleString("en-US")} characters or fewer.`,
        code: "INPUT_TOO_LONG",
        fallbackToManual: true,
      },
      { status: 400 },
    );
  }

  const rateLimit = checkAndConsumeRateLimit({
    clientKey: getClientKey(request),
    windowSeconds: env.RATE_LIMIT_WINDOW_SECONDS,
    maxRequests: env.RATE_LIMIT_MAX_REQUESTS,
  });

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `Too many extraction requests. Please wait ${rateLimit.retryAfterSeconds}s or add workloads manually below.`,
        code: "RATE_LIMITED",
        fallbackToManual: true,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      },
    );
  }

  const budget = checkAndReserveDailyBudget({
    dailyBudgetUsd: env.LLM_DAILY_BUDGET_USD,
  });

  if (!budget.allowed) {
    return NextResponse.json(
      {
        error:
          "Daily AI extraction budget has been reached. You can continue configuring workloads manually below.",
        code: "DAILY_BUDGET_EXCEEDED",
        fallbackToManual: true,
      },
      { status: 429 },
    );
  }

  try {
    const result = await extractWorkloadsFromDescription({
      description: parsedBody.data.description,
      env,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof LlmClientError) {
      // Log only sanitized error category—never API keys or user descriptions.
      console.error("[ai-extract]", error.code);
      return NextResponse.json(
        {
          error: error.message,
          code: error.code,
          fallbackToManual: true,
        },
        { status: error.httpStatus },
      );
    }

    console.error("[ai-extract]", "UNEXPECTED_ERROR");
    return NextResponse.json(
      {
        error:
          "Something went wrong while analyzing your description. Please enter your workload manually below.",
        code: "INTERNAL_ERROR",
        fallbackToManual: true,
      },
      { status: 500 },
    );
  }
}
