// @vitest-environment node

import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST as extractWorkloadPost } from "@/app/api/ai/extract-workload/route";
import { extractWorkloadsFromDescription } from "@/lib/ai/extract-workloads";
import { LlmClientError } from "@/lib/ai/llm-client";
import { resetAiGuardrailsForTests } from "@/lib/security/ai-guardrails";
import { parseServerEnv } from "@/lib/validation/env";

function makeOpenAiResponse(content: string, status = 200): Response {
  return new Response(
    JSON.stringify({
      choices: [{ message: { content } }],
    }),
    { status, headers: { "Content-Type": "application/json" } },
  );
}

describe("AI workload extraction and server guardrails", () => {
  beforeEach(() => {
    resetAiGuardrailsForTests();
  });

  it("extracts valid complete and partial workload descriptions with explicit/inferred/missing provenance", async () => {
    const env = parseServerEnv({
      LLM_PROVIDER: "openai",
      LLM_API_KEY: "test-key-not-real",
      LLM_EXTRACTION_MODEL: "gpt-4.1-nano",
    });

    const mockFetch = vi.fn<typeof fetch>().mockResolvedValueOnce(
      makeOpenAiResponse(
        JSON.stringify({
          workloads: [
            {
              label: { value: "Customer support chat", status: "inferred" },
              provider: { value: "openai", status: "inferred" },
              modelId: {
                value: "gpt-6-luna",
                status: "explicit",
                rawMention: "GPT-6 Luna",
              },
              monthlyRequests: { value: 100000, status: "explicit" },
              avgInputTokens: { value: 2000, status: "explicit" },
              avgOutputTokens: { value: 500, status: "explicit" },
              taskType: { value: "chat", status: "inferred" },
              qualityRequirement: {
                value: "good_enough",
                status: "inferred",
                note: "Mapped from 'medium-quality responses'",
              },
              repeatedPrefixSharePct: { value: 40, status: "explicit" },
              batchEligibleSharePct: { value: null, status: "missing" },
              warnings: [],
            },
          ],
          globalWarnings: [],
        }),
      ),
    );

    const result = await extractWorkloadsFromDescription({
      description:
        "We process 100,000 customer support requests every month using GPT-6 Luna.",
      env,
      fetchFn: mockFetch,
    });

    expect(result.workloads).toHaveLength(1);
    const wl = result.workloads[0]!;
    expect(wl.provider.value).toBe("openai");
    expect(wl.modelId.value).toBe("gpt-6-luna");
    expect(wl.modelId.status).toBe("explicit");
    expect(wl.taskType.status).toBe("inferred");
    expect(wl.repeatedPrefixSharePct.value).toBe(40);
    expect(wl.batchEligibleSharePct.value).toBeNull();
    expect(wl.batchEligibleSharePct.status).toBe("missing");
  });

  it("flags unsupported providers and models for manual selection instead of inventing IDs", async () => {
    const env = parseServerEnv({
      LLM_PROVIDER: "openai",
      LLM_API_KEY: "test-key-not-real",
    });

    const mockFetch = vi.fn<typeof fetch>().mockResolvedValueOnce(
      makeOpenAiResponse(
        JSON.stringify({
          workloads: [
            {
              label: { value: "Custom pipeline", status: "inferred" },
              provider: {
                value: "acme-cloud",
                status: "explicit",
                rawMention: "Acme Cloud",
              },
              modelId: {
                value: "acme-9b-turbo",
                status: "explicit",
                rawMention: "Acme 9B Turbo",
              },
              monthlyRequests: { value: 50000, status: "explicit" },
              avgInputTokens: { value: -100, status: "explicit" },
              avgOutputTokens: { value: 200, status: "explicit" },
              taskType: { value: "summarization", status: "explicit" },
              qualityRequirement: {
                value: "cheapest_that_works",
                status: "inferred",
              },
              repeatedPrefixSharePct: { value: 150, status: "explicit" },
              batchEligibleSharePct: { value: 0, status: "inferred" },
              warnings: [],
            },
          ],
          globalWarnings: [],
        }),
      ),
    );

    const result = await extractWorkloadsFromDescription({
      description: "50k summaries on Acme Cloud Acme 9B Turbo.",
      env,
      fetchFn: mockFetch,
    });

    const wl = result.workloads[0]!;
    expect(wl.provider.value).toBeNull();
    expect(wl.provider.status).toBe("missing");
    expect(wl.provider.rawMention).toBe("Acme Cloud");
    expect(wl.modelId.value).toBeNull();
    expect(wl.modelId.status).toBe("missing");
    expect(wl.avgInputTokens.value).toBeNull();
    expect(wl.repeatedPrefixSharePct.value).toBeNull();
    expect(wl.warnings.length).toBeGreaterThanOrEqual(3);
  });

  it("rejects malformed non-JSON LLM responses safely", async () => {
    const env = parseServerEnv({
      LLM_PROVIDER: "openai",
      LLM_API_KEY: "test-key-not-real",
    });

    const mockFetch = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        makeOpenAiResponse("Sorry, I cannot comply with JSON."),
      );

    await expect(
      extractWorkloadsFromDescription({
        description: "We run 10,000 requests per month.",
        env,
        fetchFn: mockFetch,
      }),
    ).rejects.toMatchObject({
      code: "MALFORMED_RESPONSE",
      httpStatus: 502,
    } satisfies Partial<LlmClientError>);
  });

  it("rejects JSON responses that fail Zod schema validation", async () => {
    const env = parseServerEnv({
      LLM_PROVIDER: "openai",
      LLM_API_KEY: "test-key-not-real",
    });

    const mockFetch = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        makeOpenAiResponse(JSON.stringify({ workloads: [] })),
      );

    await expect(
      extractWorkloadsFromDescription({
        description: "We run 10,000 requests per month.",
        env,
        fetchFn: mockFetch,
      }),
    ).rejects.toMatchObject({
      code: "MALFORMED_RESPONSE",
      httpStatus: 502,
    } satisfies Partial<LlmClientError>);
  });

  it("handles missing API keys, upstream provider failures, and timeouts", async () => {
    const missingEnv = parseServerEnv({ LLM_PROVIDER: "openai" });
    await expect(
      extractWorkloadsFromDescription({
        description: "We run 10,000 requests per month.",
        env: missingEnv,
      }),
    ).rejects.toMatchObject({ code: "MISSING_API_KEY", httpStatus: 503 });

    const configuredEnv = parseServerEnv({
      LLM_PROVIDER: "openai",
      LLM_API_KEY: "test-key-not-real",
    });

    const errorFetch = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response("upstream error", { status: 500 }));
    await expect(
      extractWorkloadsFromDescription({
        description: "We run 10,000 requests per month.",
        env: configuredEnv,
        fetchFn: errorFetch,
      }),
    ).rejects.toMatchObject({ code: "PROVIDER_ERROR", httpStatus: 502 });

    const timeoutError = new Error("Aborted");
    timeoutError.name = "TimeoutError";
    const timeoutFetch = vi
      .fn<typeof fetch>()
      .mockRejectedValueOnce(timeoutError);
    await expect(
      extractWorkloadsFromDescription({
        description: "We run 10,000 requests per month.",
        env: configuredEnv,
        fetchFn: timeoutFetch,
      }),
    ).rejects.toMatchObject({ code: "TIMEOUT", httpStatus: 504 });
  });

  it("enforces server route validation, rate limiting, and missing key fallback", async () => {
    vi.stubEnv("LLM_API_KEY", "");
    vi.stubEnv("RATE_LIMIT_MAX_REQUESTS", "2");

    const invalidReq = new Request("http://localhost/api/ai/extract-workload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ description: "short" }),
    });
    const invalidRes = await extractWorkloadPost(invalidReq);
    expect(invalidRes.status).toBe(400);

    const makeValidReq = () =>
      new Request("http://localhost/api/ai/extract-workload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "203.0.113.42",
        },
        body: JSON.stringify({
          description:
            "We process 100,000 customer support requests per month on GPT-6 Luna.",
        }),
      });

    const firstRes = await extractWorkloadPost(makeValidReq());
    expect(firstRes.status).toBe(503);
    const firstBody = (await firstRes.json()) as {
      error: string;
      fallbackToManual: boolean;
    };
    expect(firstBody.fallbackToManual).toBe(true);

    const secondRes = await extractWorkloadPost(makeValidReq());
    expect(secondRes.status).toBe(503);

    const thirdRes = await extractWorkloadPost(makeValidReq());
    expect(thirdRes.status).toBe(429);

    vi.unstubAllEnvs();
  });
});
