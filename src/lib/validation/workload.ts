import { z } from "zod";
import {
  getDefaultModelForProvider,
  isModelValidForProvider,
} from "@/lib/models/registry";
import type {
  LlmProviderId,
  QualityRequirement,
  TaskType,
  WorkloadLine,
} from "@/types";

export const providerIdSchema = z.enum(
  ["openai", "anthropic", "google", "mistral", "deepseek", "groq"],
  { errorMap: () => ({ message: "Select a supported provider." }) },
);

export const taskTypeSchema = z.enum(
  [
    "chat",
    "classification_extraction",
    "summarization",
    "code_generation",
    "rag_qa",
    "agentic_multistep",
  ],
  { errorMap: () => ({ message: "Select a supported task type." }) },
);

export const qualityRequirementSchema = z.enum(
  ["must_stay_frontier", "good_enough", "cheapest_that_works"],
  { errorMap: () => ({ message: "Select a quality requirement." }) },
);

function finiteNonNegativeNumber(label: string) {
  return z
    .number({
      required_error: `${label} is required.`,
      invalid_type_error: `Enter a valid number for ${label.toLowerCase()}.`,
    })
    .finite(`Enter a valid number for ${label.toLowerCase()}.`)
    .min(0, `${label} cannot be negative.`);
}

function percentageNumber(label: string) {
  return z
    .number({
      required_error: `${label} is required.`,
      invalid_type_error: `Enter a percentage between 0 and 100 for ${label.toLowerCase()}.`,
    })
    .finite(`Enter a valid percentage for ${label.toLowerCase()}.`)
    .min(0, `${label} must be between 0% and 100%.`)
    .max(100, `${label} must be between 0% and 100%.`);
}

export const workloadInputSchema = z
  .object({
    label: z
      .string()
      .trim()
      .max(80, "Workload name must be 80 characters or fewer."),
    provider: providerIdSchema,
    modelId: z.string().trim().min(1, "Select a model for this workload."),
    monthlyRequests: finiteNonNegativeNumber("Monthly requests"),
    avgInputTokens: finiteNonNegativeNumber("Average input tokens"),
    avgOutputTokens: finiteNonNegativeNumber("Average output tokens"),
    taskType: taskTypeSchema,
    qualityRequirement: qualityRequirementSchema,
    repeatedPrefixSharePct: percentageNumber("Repeated prefix share"),
    batchEligibleSharePct: percentageNumber("Batch-eligible share"),
  })
  .superRefine((data, ctx) => {
    if (!isModelValidForProvider(data.provider, data.modelId)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["modelId"],
        message: "Selected model does not belong to the chosen provider.",
      });
    }
  });

export const workloadLineSchema = workloadInputSchema.and(
  z.object({
    id: z.string().trim().min(1, "Workload ID is required."),
    updatedAt: z.string().trim().min(1),
  }),
);

export type WorkloadFormInput = z.infer<typeof workloadInputSchema>;

export function generateWorkloadId(): string {
  if (
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.randomUUID === "function"
  ) {
    return `wl_${globalThis.crypto.randomUUID()}`;
  }

  return `wl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function createDefaultWorkload(overrides?: {
  readonly id?: string;
  readonly label?: string;
  readonly provider?: LlmProviderId;
  readonly modelId?: string;
  readonly monthlyRequests?: number;
  readonly avgInputTokens?: number;
  readonly avgOutputTokens?: number;
  readonly taskType?: TaskType;
  readonly qualityRequirement?: QualityRequirement;
  readonly repeatedPrefixSharePct?: number;
  readonly batchEligibleSharePct?: number;
}): WorkloadLine {
  const provider: LlmProviderId = overrides?.provider ?? "openai";
  const defaultModel = getDefaultModelForProvider(provider);
  const modelId =
    overrides?.modelId && isModelValidForProvider(provider, overrides.modelId)
      ? overrides.modelId
      : defaultModel.id;

  return {
    id: overrides?.id ?? generateWorkloadId(),
    label: overrides?.label ?? "Primary chat workload",
    provider,
    modelId,
    monthlyRequests: overrides?.monthlyRequests ?? 100000,
    avgInputTokens: overrides?.avgInputTokens ?? 1200,
    avgOutputTokens: overrides?.avgOutputTokens ?? 350,
    taskType: overrides?.taskType ?? "chat",
    qualityRequirement: overrides?.qualityRequirement ?? "good_enough",
    repeatedPrefixSharePct: overrides?.repeatedPrefixSharePct ?? 25,
    batchEligibleSharePct: overrides?.batchEligibleSharePct ?? 0,
    updatedAt: new Date().toISOString(),
  };
}
