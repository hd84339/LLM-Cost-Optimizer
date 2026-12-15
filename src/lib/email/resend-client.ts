import { assertServerContext } from "@/lib/security/env-guard";
import type { ServerEnv } from "@/lib/validation/env";

export type EmailDeliveryStatus =
  | "sent"
  | "not_configured"
  | "failed";

export interface ReportEmailResult {
  readonly sent: boolean;
  readonly status: EmailDeliveryStatus;
  readonly message: string;
}

const PLACEHOLDER_RESEND_KEYS = new Set([
  "your-resend-api-key",
  "changeme",
  "replace-me",
]);

function isValidResendKey(key: string | undefined): key is string {
  if (!key) {
    return false;
  }
  const trimmed = key.trim();
  return trimmed.length > 0 && !PLACEHOLDER_RESEND_KEYS.has(trimmed.toLowerCase());
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export async function sendReportConfirmationEmail(options: {
  readonly toEmail: string;
  readonly reportUrl: string;
  readonly baselineMonthlyUsd: number;
  readonly optimizedMonthlyUsd: number;
  readonly monthlySavingsUsd: number;
  readonly annualSavingsUsd: number;
  readonly env: ServerEnv;
  readonly fetchFn?: typeof fetch;
}): Promise<ReportEmailResult> {
  assertServerContext("Resend email client");

  const { env, fetchFn = fetch } = options;

  if (!isValidResendKey(env.RESEND_API_KEY) || !env.RESEND_FROM_EMAIL) {
    return {
      sent: false,
      status: "not_configured",
      message:
        "Transactional email is not configured on this server (missing RESEND_API_KEY or RESEND_FROM_EMAIL). Your shareable report URL is ready below.",
    };
  }

  const formatUsd = (n: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(n);

  const safeUrl = escapeHtml(options.reportUrl);
  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; color: #0f172a;">
      <h2 style="margin-bottom: 8px;">Your TokenWise LLM Cost Report</h2>
      <p style="color: #475569; margin-top: 0;">Optimize your AI spend. Keep your intelligence.</p>
      <div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 20px 0; background: #f8fafc;">
        <p style="margin: 4px 0;"><strong>Baseline monthly spend:</strong> ${formatUsd(options.baselineMonthlyUsd)}</p>
        <p style="margin: 4px 0;"><strong>Optimized monthly spend:</strong> ${formatUsd(options.optimizedMonthlyUsd)}</p>
        <p style="margin: 4px 0; color: #059669;"><strong>Projected monthly savings:</strong> ${formatUsd(options.monthlySavingsUsd)} (${formatUsd(options.annualSavingsUsd)}/year)</p>
      </div>
      <p>View or share your report anytime:</p>
      <p><a href="${safeUrl}" style="display: inline-block; background: #2563eb; color: #ffffff; padding: 10px 18px; border-radius: 6px; text-decoration: none; font-weight: 600;">Open TokenWise Report</a></p>
      <p style="color: #64748b; font-size: 12px; margin-top: 24px;">Direct link: ${safeUrl}</p>
    </div>
  `.trim();

  const text = [
    "Your TokenWise LLM Cost Optimization Report",
    "",
    `Baseline monthly spend: ${formatUsd(options.baselineMonthlyUsd)}`,
    `Optimized monthly spend: ${formatUsd(options.optimizedMonthlyUsd)}`,
    `Projected monthly savings: ${formatUsd(options.monthlySavingsUsd)} (${formatUsd(options.annualSavingsUsd)}/year)`,
    "",
    `View report: ${options.reportUrl}`,
  ].join("\n");

  try {
    const response = await fetchFn("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
      },
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({
        from: env.RESEND_FROM_EMAIL,
        to: [options.toEmail],
        subject: `Your TokenWise Report — Save ${formatUsd(options.monthlySavingsUsd)}/mo`,
        html,
        text,
      }),
    });

    if (!response.ok) {
      return {
        sent: false,
        status: "failed",
        message:
          "Report saved, but confirmation email delivery failed. You can still open or copy your shareable report link below.",
      };
    }

    return {
      sent: true,
      status: "sent",
      message: "Confirmation email sent with your shareable report link.",
    };
  } catch {
    return {
      sent: false,
      status: "failed",
      message:
        "Report saved, but confirmation email timed out. You can still open or copy your shareable report link below.",
    };
  }
}
