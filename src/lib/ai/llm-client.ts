import { assertServerContext } from "@/lib/security/env-guard";
import type { ServerEnv } from "@/lib/validation/env";

export type LlmErrorCode =
  | "MISSING_API_KEY"
  | "TIMEOUT"
  | "PROVIDER_ERROR"
  | "MALFORMED_RESPONSE";

export class LlmClientError extends Error {
  readonly code: LlmErrorCode;
  readonly httpStatus: number;

  constructor(code: LlmErrorCode, message: string, httpStatus: number) {
    super(message);
    this.name = "LlmClientError";
    this.code = code;
    this.httpStatus = httpStatus;
  }
}

export type FetchLike = typeof fetch;

const PLACEHOLDER_KEYS = new Set([
  "your-llm-api-key",
  "changeme",
  "replace-me",
]);

function isConfiguredApiKey(apiKey: string | undefined): apiKey is string {
  if (!apiKey) {
    return false;
  }
  const normalized = apiKey.trim();
  return normalized.length > 0 && !PLACEHOLDER_KEYS.has(normalized.toLowerCase());
}

export interface LlmCompletionResult {
  readonly rawText: string;
  readonly provider: ServerEnv["LLM_PROVIDER"];
  readonly model: string;
}

export async function requestWorkloadExtractionJson(options: {
  readonly systemPrompt: string;
  readonly userDescription: string;
  readonly env: ServerEnv;
  readonly fetchFn?: FetchLike;
}): Promise<LlmCompletionResult> {
  assertServerContext("LLM extraction client");

  const { systemPrompt, userDescription, env, fetchFn = fetch } = options;

  if (!isConfiguredApiKey(env.LLM_API_KEY)) {
    throw new LlmClientError(
      "MISSING_API_KEY",
      "AI workload extraction is not configured on this server yet. You can add and edit workloads manually below.",
      503,
    );
  }

  const signal = AbortSignal.timeout(env.LLM_REQUEST_TIMEOUT_MS);

  try {
    if (env.LLM_PROVIDER === "openai") {
      const baseUrl = (env.LLM_BASE_URL || "https://api.openai.com/v1").replace(
        /\/$/,
        "",
      );
      const response = await fetchFn(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${env.LLM_API_KEY}`,
        },
        signal,
        body: JSON.stringify({
          model: env.LLM_EXTRACTION_MODEL,
          temperature: 0,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userDescription },
          ],
        }),
      });

      if (!response.ok) {
        throw new LlmClientError(
          "PROVIDER_ERROR",
          "The AI extraction service returned an error. Please try again or enter your workload manually below.",
          502,
        );
      }

      const data = (await response.json()) as {
        choices?: Array<{ message?: { content?: string | null } }>;
      };
      const rawText = data.choices?.[0]?.message?.content;
      if (typeof rawText !== "string" || rawText.trim().length === 0) {
        throw new LlmClientError(
          "MALFORMED_RESPONSE",
          "The AI service returned an empty extraction response. Please try again or enter your workload manually.",
          502,
        );
      }

      return {
        rawText,
        provider: env.LLM_PROVIDER,
        model: env.LLM_EXTRACTION_MODEL,
      };
    }

    if (env.LLM_PROVIDER === "anthropic") {
      const response = await fetchFn("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": env.LLM_API_KEY,
          "anthropic-version": "2023-06-01",
        },
        signal,
        body: JSON.stringify({
          model: env.LLM_EXTRACTION_MODEL,
          max_tokens: 1500,
          temperature: 0,
          system: systemPrompt,
          messages: [{ role: "user", content: userDescription }],
        }),
      });

      if (!response.ok) {
        throw new LlmClientError(
          "PROVIDER_ERROR",
          "The AI extraction service returned an error. Please try again or enter your workload manually below.",
          502,
        );
      }

      const data = (await response.json()) as {
        content?: Array<{ type?: string; text?: string }>;
      };
      const textBlock = data.content?.find((item) => item.type === "text")?.text;
      if (typeof textBlock !== "string" || textBlock.trim().length === 0) {
        throw new LlmClientError(
          "MALFORMED_RESPONSE",
          "The AI service returned an empty extraction response. Please try again or enter your workload manually.",
          502,
        );
      }

      return {
        rawText: textBlock,
        provider: env.LLM_PROVIDER,
        model: env.LLM_EXTRACTION_MODEL,
      };
    }

    // Google Gemini API
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      env.LLM_EXTRACTION_MODEL,
    )}:generateContent`;
    const response = await fetchFn(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": env.LLM_API_KEY,
      },
      signal,
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: userDescription }],
          },
        ],
        generationConfig: {
          temperature: 0,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!response.ok) {
      throw new LlmClientError(
        "PROVIDER_ERROR",
        "The AI extraction service returned an error. Please try again or enter your workload manually below.",
        502,
      );
    }

    const data = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof rawText !== "string" || rawText.trim().length === 0) {
      throw new LlmClientError(
        "MALFORMED_RESPONSE",
        "The AI service returned an empty extraction response. Please try again or enter your workload manually.",
        502,
      );
    }

    return {
      rawText,
      provider: env.LLM_PROVIDER,
      model: env.LLM_EXTRACTION_MODEL,
    };
  } catch (error) {
    if (error instanceof LlmClientError) {
      throw error;
    }

    if (
      error instanceof Error &&
      (error.name === "TimeoutError" || error.name === "AbortError")
    ) {
      throw new LlmClientError(
        "TIMEOUT",
        "The AI extraction request timed out. Please try again or enter your workload manually below.",
        504,
      );
    }

    throw new LlmClientError(
      "PROVIDER_ERROR",
      "Unable to reach the AI extraction service. You can continue configuring workloads manually below.",
      502,
    );
  }
}
