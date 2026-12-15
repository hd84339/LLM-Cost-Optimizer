import { NextResponse } from "next/server";
import { savePriceDropAlert } from "@/lib/db/reports-repository";
import { checkAndConsumeRateLimit } from "@/lib/security/ai-guardrails";
import { getServerEnv } from "@/lib/security/env-guard";
import { priceDropAlertSchema } from "@/lib/validation/lead";

function getClientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return `alert:${forwarded.split(",")[0]?.trim() || "unknown"}`;
  }
  const realIp = request.headers.get("x-real-ip");
  return `alert:${realIp?.trim() || "local-client"}`;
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

  const parsed = priceDropAlertSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ??
          "Please enter a valid email address.",
        code: "VALIDATION_ERROR",
      },
      { status: 400 },
    );
  }

  try {
    const saved = await savePriceDropAlert({
      email: parsed.data.email,
      provider: parsed.data.provider,
      modelId: parsed.data.modelId || undefined,
      reportSlug: parsed.data.reportSlug || undefined,
    });

    return NextResponse.json(
      {
        subscribed: true,
        storageMode: saved.storageMode,
        message:
          saved.storageMode === "supabase"
            ? "Subscribed to provider price-drop alerts."
            : "Alert preference recorded in local session store (configure Supabase for persistent production storage).",
      },
      { status: 201 },
    );
  } catch {
    console.error("[alerts-create]", "PERSISTENCE_FAILED");
    return NextResponse.json(
      {
        error: "Unable to save price-drop alert subscription right now.",
        code: "PERSISTENCE_ERROR",
      },
      { status: 500 },
    );
  }
}
