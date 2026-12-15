// @vitest-environment node

import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST as alertsPost } from "@/app/api/alerts/route";
import { POST as reportsPost } from "@/app/api/reports/route";
import {
  clearLocalEphemeralStoreForTests,
  getPublicReportBySlug,
} from "@/lib/db/reports-repository";
import { sendReportConfirmationEmail } from "@/lib/email/resend-client";
import { resetAiGuardrailsForTests } from "@/lib/security/ai-guardrails";
import { parseServerEnv } from "@/lib/validation/env";

const SAMPLE_WORKLOAD = {
  id: "wl_test_1",
  label: "Customer support chat",
  provider: "openai",
  modelId: "gpt-6.2-astra",
  monthlyRequests: 250_000,
  avgInputTokens: 2000,
  avgOutputTokens: 500,
  taskType: "chat",
  qualityRequirement: "good_enough",
  repeatedPrefixSharePct: 40,
  batchEligibleSharePct: 20,
  updatedAt: "2026-12-15T00:00:00.000Z",
} as const;

describe("Reports API, alerts API, public report privacy, and Resend email client", () => {
  beforeEach(() => {
    resetAiGuardrailsForTests();
    clearLocalEphemeralStoreForTests();
  });

  it("creates a report, strips PII from public lookup, and safely handles missing email creds", async () => {
    const request = new Request("http://127.0.0.1:3000/api/reports", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "203.0.113.10",
      },
      body: JSON.stringify({
        email: "private-founder@secretcorp.example",
        companyName: "SecretCorp LLC",
        role: "CTO",
        monthlySpendBand: "$2,000 – $10,000 / mo",
        title: "Q4 Support Workload Optimization",
        includeMeterlineDiscount: true,
        workloads: [SAMPLE_WORKLOAD],
      }),
    });

    const response = await reportsPost(request);
    expect(response.status).toBe(201);

    const payload = (await response.json()) as {
      publicSlug: string;
      reportPath: string;
      storageMode: string;
      emailStatus: string;
      emailSent: boolean;
    };

    expect(payload.publicSlug).toMatch(/^[A-Za-z0-9_-]{16,64}$/);
    expect(payload.reportPath).toBe(`/report/${payload.publicSlug}`);
    expect(payload.storageMode).toBe("local_ephemeral");
    expect(payload.emailStatus).toBe("not_configured");
    expect(payload.emailSent).toBe(false);

    const publicReport = await getPublicReportBySlug(payload.publicSlug);
    expect(publicReport).not.toBeNull();
    expect(publicReport?.title).toBe("Q4 Support Workload Optimization");
    expect(publicReport?.summary.baselineMonthlyCostUsd).toBeGreaterThan(0);

    const serialized = JSON.stringify(publicReport);
    expect(serialized).not.toContain("private-founder@secretcorp.example");
    expect(serialized).not.toContain("SecretCorp LLC");
    expect(serialized).not.toContain("CTO");
    expect(serialized).not.toContain("service_role");
  });

  it("returns null for malformed or missing report slugs", async () => {
    expect(await getPublicReportBySlug("too-short")).toBeNull();
    expect(await getPublicReportBySlug("../../etc/passwd")).toBeNull();
    expect(
      await getPublicReportBySlug("nonexistent_slug_with_valid_len_123"),
    ).toBeNull();
  });

  it("rejects invalid report payloads and enforces per-IP rate limiting", async () => {
    const badRes = await reportsPost(
      new Request("http://127.0.0.1:3000/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "203.0.113.11",
        },
        body: JSON.stringify({
          email: "not-an-email",
          companyName: "",
          role: "",
          monthlySpendBand: "",
          workloads: [],
        }),
      }),
    );
    expect(badRes.status).toBe(400);

    // Exhaust default limit (10 requests per window) on same IP
    for (let i = 0; i < 9; i += 1) {
      const ok = await alertsPost(
        new Request("http://127.0.0.1:3000/api/alerts", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-forwarded-for": "203.0.113.99",
          },
          body: JSON.stringify({
            email: "alerts@example.com",
            provider: "openai",
            modelId: "gpt-6.2-astra",
          }),
        }),
      );
      expect(ok.status).toBe(201);
    }

    const tenth = await alertsPost(
      new Request("http://127.0.0.1:3000/api/alerts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "203.0.113.99",
        },
        body: JSON.stringify({
          email: "alerts@example.com",
          provider: "openai",
          modelId: "gpt-6.2-astra",
        }),
      }),
    );
    expect(tenth.status).toBe(201);

    const limited = await alertsPost(
      new Request("http://127.0.0.1:3000/api/alerts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "203.0.113.99",
        },
        body: JSON.stringify({
          email: "alerts@example.com",
          provider: "openai",
          modelId: "gpt-6.2-astra",
        }),
      }),
    );
    expect(limited.status).toBe(429);
  });

  it("sends transactional email via Resend REST API when configured (mocked)", async () => {
    const env = parseServerEnv({
      RESEND_API_KEY: "re_test_valid_mock_key",
      RESEND_FROM_EMAIL: "TokenWise <reports@tokenwise.example>",
    });

    const mockFetch = vi.fn<typeof fetch>().mockResolvedValueOnce(
      new Response(JSON.stringify({ id: "email_123" }), { status: 200 }),
    );

    const result = await sendReportConfirmationEmail({
      toEmail: "eng@example.com",
      reportUrl: "https://tokenwise.example/report/abcd1234abcd1234",
      baselineMonthlyUsd: 4000,
      optimizedMonthlyUsd: 1200,
      monthlySavingsUsd: 2800,
      annualSavingsUsd: 33600,
      env,
      fetchFn: mockFetch,
    });

    expect(result.sent).toBe(true);
    expect(result.status).toBe("sent");
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch).toHaveBeenCalledWith(
      "https://api.resend.com/emails",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Authorization: "Bearer re_test_valid_mock_key",
        }),
      }),
    );
  });
});
