import { buildWorkloadExtractionSystemPrompt } from "@/lib/ai/extraction-prompt";
import {
  LlmClientError,
  requestWorkloadExtractionJson,
  type FetchLike,
} from "@/lib/ai/llm-client";
import type { ServerEnv } from "@/lib/validation/env";
import {
  extractJsonFromModelText,
  normalizeExtractedWorkloads,
  rawLlmExtractionPayloadSchema,
  type NormalizedExtractionResponse,
} from "@/lib/validation/ai-intake";

export interface WorkloadExtractionOutput extends NormalizedExtractionResponse {
  readonly providerUsed: ServerEnv["LLM_PROVIDER"];
  readonly modelUsed: string;
}

export async function extractWorkloadsFromDescription(options: {
  readonly description: string;
  readonly env: ServerEnv;
  readonly fetchFn?: FetchLike;
}): Promise<WorkloadExtractionOutput> {
  const systemPrompt = buildWorkloadExtractionSystemPrompt();
  const completion = await requestWorkloadExtractionJson({
    systemPrompt,
    userDescription: options.description,
    env: options.env,
    fetchFn: options.fetchFn,
  });

  let parsedJson: unknown;
  try {
    parsedJson = extractJsonFromModelText(completion.rawText);
  } catch {
    throw new LlmClientError(
      "MALFORMED_RESPONSE",
      "The AI model returned malformed JSON that could not be parsed. Please try again or enter your workload manually below.",
      502,
    );
  }

  const schemaResult = rawLlmExtractionPayloadSchema.safeParse(parsedJson);
  if (!schemaResult.success) {
    throw new LlmClientError(
      "MALFORMED_RESPONSE",
      "The AI response did not match the expected workload extraction format. Please try again or configure your workload manually below.",
      502,
    );
  }

  const normalized = normalizeExtractedWorkloads(schemaResult.data);
  return {
    ...normalized,
    providerUsed: completion.provider,
    modelUsed: completion.model,
  };
}
