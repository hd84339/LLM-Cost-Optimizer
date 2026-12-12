import { z } from "zod";
import {
  isModelValidForProvider,
  MODEL_CATALOG,
  PROVIDERS,
  QUALITY_REQUIREMENT_OPTIONS,
  TASK_TYPE_OPTIONS,
} from "@/lib/models/registry";
import {
  providerIdSchema,
  qualityRequirementSchema,
  taskTypeSchema,
} from "@/lib/validation/workload";
import type { LlmProviderId, QualityRequirement, TaskType } from "@/types";

export const AI_INTAKE_MIN_CHARS = 10;
export const AI_INTAKE_MAX_CHARS = 4000;

export const aiIntakeRequestSchema = z.object({
  description: z
    .string({
      required_error: "Please enter a workload description.",
      invalid_type_error: "Workload description must be text.",
    })
    .trim()
    .min(
      AI_INTAKE_MIN_CHARS,
      `Please enter at least ${AI_INTAKE_MIN_CHARS} characters describing your workload.`,
    )
    .max(
      AI_INTAKE_MAX_CHARS,
      `Description must be ${AI_INTAKE_MAX_CHARS.toLocaleString("en-US")} characters or fewer.`,
    ),
});

export const fieldProvenanceStatusSchema = z.enum([
  "explicit",
  "inferred",
  "missing",
]);

export type FieldProvenanceStatus = z.infer<typeof fieldProvenanceStatusSchema>;

function rawNullableFieldSchema<T extends z.ZodTypeAny>(valueSchema: T) {
  return z.object({
    value: valueSchema.nullable().default(null),
    status: fieldProvenanceStatusSchema.default("missing"),
    rawMention: z.string().trim().max(120).nullable().optional(),
    note: z.string().trim().max(240).optional(),
  });
}

/**
 * Permissive raw schema used to validate the JSON returned by the LLM before
 * deterministic cross-checking against the Phase 2 provider/model registry.
 */
export const rawLlmWorkloadSchema = z.object({
  label: rawNullableFieldSchema(z.string().trim().max(80)),
  provider: rawNullableFieldSchema(z.string().trim().max(80)),
  modelId: rawNullableFieldSchema(z.string().trim().max(120)),
  monthlyRequests: rawNullableFieldSchema(z.number()),
  avgInputTokens: rawNullableFieldSchema(z.number()),
  avgOutputTokens: rawNullableFieldSchema(z.number()),
  taskType: rawNullableFieldSchema(z.string().trim().max(80)),
  qualityRequirement: rawNullableFieldSchema(z.string().trim().max(80)),
  repeatedPrefixSharePct: rawNullableFieldSchema(z.number()),
  batchEligibleSharePct: rawNullableFieldSchema(z.number()),
  warnings: z.array(z.string().trim().max(240)).max(10).default([]),
});

export const rawLlmExtractionPayloadSchema = z.object({
  workloads: z.array(rawLlmWorkloadSchema).min(1).max(5),
  globalWarnings: z.array(z.string().trim().max(240)).max(10).default([]),
});

export type RawLlmExtractionPayload = z.infer<
  typeof rawLlmExtractionPayloadSchema
>;

export interface ExtractedField<T> {
  readonly value: T | null;
  readonly status: FieldProvenanceStatus;
  readonly rawMention?: string | null;
  readonly note?: string;
}

export interface ExtractedWorkloadCandidate {
  readonly tempId: string;
  readonly label: ExtractedField<string>;
  readonly provider: ExtractedField<LlmProviderId>;
  readonly modelId: ExtractedField<string>;
  readonly monthlyRequests: ExtractedField<number>;
  readonly avgInputTokens: ExtractedField<number>;
  readonly avgOutputTokens: ExtractedField<number>;
  readonly taskType: ExtractedField<TaskType>;
  readonly qualityRequirement: ExtractedField<QualityRequirement>;
  readonly repeatedPrefixSharePct: ExtractedField<number>;
  readonly batchEligibleSharePct: ExtractedField<number>;
  readonly warnings: readonly string[];
}

export interface NormalizedExtractionResponse {
  readonly workloads: readonly ExtractedWorkloadCandidate[];
  readonly globalWarnings: readonly string[];
}

function normalizeProvider(
  raw: z.infer<typeof rawLlmWorkloadSchema>["provider"],
  warnings: string[],
): ExtractedField<LlmProviderId> {
  if (!raw.value || raw.status === "missing") {
    return {
      value: null,
      status: "missing",
      rawMention: raw.rawMention ?? null,
      note: raw.note,
    };
  }

  const normalized = raw.value.toLowerCase().trim();
  const directParse = providerIdSchema.safeParse(normalized);
  if (directParse.success) {
    return {
      value: directParse.data,
      status: raw.status,
      rawMention: raw.rawMention ?? raw.value,
      note: raw.note,
    };
  }

  // Try matching by provider display name (e.g., "Google Gemini" -> "google").
  const byName = PROVIDERS.find(
    (p) =>
      p.name.toLowerCase() === normalized ||
      (normalized === "gemini" && p.id === "google") ||
      (normalized === "google gemini" && p.id === "google") ||
      (normalized.startsWith("groq") && p.id === "groq"),
  );

  if (byName) {
    return {
      value: byName.id,
      status: raw.status,
      rawMention: raw.rawMention ?? raw.value,
      note: raw.note,
    };
  }

  warnings.push(
    `Provider "${raw.rawMention ?? raw.value}" is not supported yet. Please select one of the supported providers manually.`,
  );
  return {
    value: null,
    status: "missing",
    rawMention: raw.rawMention ?? raw.value,
    note: "Unsupported provider — select manually.",
  };
}

function resolveModelCandidate(
  rawModelValue: string,
  providerId: LlmProviderId | null,
) {
  const query = rawModelValue.trim().toLowerCase();
  const pool = providerId
    ? MODEL_CATALOG.filter((m) => m.provider === providerId)
    : MODEL_CATALOG;

  const exactId = pool.find((m) => m.id.toLowerCase() === query);
  if (exactId) {
    return exactId;
  }

  const exactDisplay = pool.find((m) => m.displayName.toLowerCase() === query);
  if (exactDisplay) {
    return exactDisplay;
  }

  return undefined;
}

function normalizeModel(
  raw: z.infer<typeof rawLlmWorkloadSchema>["modelId"],
  providerField: ExtractedField<LlmProviderId>,
  warnings: string[],
): {
  provider: ExtractedField<LlmProviderId>;
  modelId: ExtractedField<string>;
} {
  if (!raw.value || raw.status === "missing") {
    return {
      provider: providerField,
      modelId: {
        value: null,
        status: "missing",
        rawMention: raw.rawMention ?? null,
        note: raw.note,
      },
    };
  }

  const matched = resolveModelCandidate(raw.value, providerField.value);
  if (matched) {
    if (
      providerField.value &&
      !isModelValidForProvider(providerField.value, matched.id)
    ) {
      warnings.push(
        `Model "${raw.rawMention ?? raw.value}" does not belong to ${providerField.value}. Please confirm the provider and model.`,
      );
      return {
        provider: providerField,
        modelId: {
          value: null,
          status: "missing",
          rawMention: raw.rawMention ?? raw.value,
          note: "Model/provider mismatch — select manually.",
        },
      };
    }

    if (matched.availabilityStatus === "retired") {
      const replacementHint = matched.replacementModelId
        ? ` Recommended replacement: ${matched.replacementModelId}.`
        : "";
      warnings.push(
        `Model "${raw.rawMention ?? raw.value}" is retired.${replacementHint} Please select a currently available model.`,
      );
      return {
        provider: providerField,
        modelId: {
          value: null,
          status: "missing",
          rawMention: raw.rawMention ?? raw.value,
          note: "Retired model — choose an active replacement.",
        },
      };
    }

    const resolvedProvider: ExtractedField<LlmProviderId> =
      providerField.value !== null
        ? providerField
        : {
            value: matched.provider,
            status: "inferred",
            rawMention: providerField.rawMention ?? null,
            note: `Inferred from model ${matched.displayName}.`,
          };

    return {
      provider: resolvedProvider,
      modelId: {
        value: matched.id,
        status: raw.status,
        rawMention: raw.rawMention ?? raw.value,
        note: raw.note,
      },
    };
  }

  warnings.push(
    `Model "${raw.rawMention ?? raw.value}" is not in the verified TokenWise model registry. Please select a supported model manually.`,
  );
  return {
    provider: providerField,
    modelId: {
      value: null,
      status: "missing",
      rawMention: raw.rawMention ?? raw.value,
      note: "Unsupported or ambiguous model — select manually.",
    },
  };
}

function normalizeNonNegativeNumber(
  raw: z.infer<typeof rawLlmWorkloadSchema>["monthlyRequests"],
  fieldLabel: string,
  warnings: string[],
): ExtractedField<number> {
  if (raw.value === null || raw.status === "missing") {
    return {
      value: null,
      status: "missing",
      note: raw.note,
    };
  }

  if (!Number.isFinite(raw.value) || raw.value < 0) {
    warnings.push(
      `Extracted value for ${fieldLabel.toLowerCase()} was invalid and cleared for manual review.`,
    );
    return {
      value: null,
      status: "missing",
      note: "Invalid value cleared — enter manually.",
    };
  }

  return {
    value: Math.round(raw.value),
    status: raw.status,
    note: raw.note,
  };
}

function normalizePercentage(
  raw: z.infer<typeof rawLlmWorkloadSchema>["repeatedPrefixSharePct"],
  fieldLabel: string,
  warnings: string[],
): ExtractedField<number> {
  if (raw.value === null || raw.status === "missing") {
    return {
      value: null,
      status: "missing",
      note: raw.note,
    };
  }

  if (!Number.isFinite(raw.value) || raw.value < 0 || raw.value > 100) {
    warnings.push(
      `Extracted ${fieldLabel.toLowerCase()} (${raw.value}) was outside 0–100% and cleared for manual review.`,
    );
    return {
      value: null,
      status: "missing",
      note: "Percentage out of 0–100% bounds — enter manually.",
    };
  }

  return {
    value: Math.round(raw.value * 10) / 10,
    status: raw.status,
    note: raw.note,
  };
}

function normalizeTaskType(
  raw: z.infer<typeof rawLlmWorkloadSchema>["taskType"],
  warnings: string[],
): ExtractedField<TaskType> {
  if (!raw.value || raw.status === "missing") {
    return { value: null, status: "missing", note: raw.note };
  }

  const normalized = raw.value.toLowerCase().trim();
  const parsed = taskTypeSchema.safeParse(normalized);
  if (parsed.success) {
    return { value: parsed.data, status: raw.status, note: raw.note };
  }

  const byLabel = TASK_TYPE_OPTIONS.find(
    (opt) => opt.label.toLowerCase() === normalized,
  );
  if (byLabel) {
    return { value: byLabel.value, status: raw.status, note: raw.note };
  }

  warnings.push(
    `Task type "${raw.value}" could not be mapped to a supported option. Please choose one manually.`,
  );
  return {
    value: null,
    status: "missing",
    note: "Unrecognized task type — select manually.",
  };
}

function normalizeQuality(
  raw: z.infer<typeof rawLlmWorkloadSchema>["qualityRequirement"],
  warnings: string[],
): ExtractedField<QualityRequirement> {
  if (!raw.value || raw.status === "missing") {
    return { value: null, status: "missing", note: raw.note };
  }

  const normalized = raw.value.toLowerCase().trim();
  const parsed = qualityRequirementSchema.safeParse(normalized);
  if (parsed.success) {
    return { value: parsed.data, status: raw.status, note: raw.note };
  }

  const byLabel = QUALITY_REQUIREMENT_OPTIONS.find(
    (opt) => opt.label.toLowerCase() === normalized,
  );
  if (byLabel) {
    return { value: byLabel.value, status: raw.status, note: raw.note };
  }

  warnings.push(
    `Quality requirement "${raw.value}" could not be mapped to a supported tier. Please select one manually.`,
  );
  return {
    value: null,
    status: "missing",
    note: "Unrecognized quality tier — select manually.",
  };
}

/**
 * Deterministically validates and normalizes raw LLM extraction JSON against
 * TokenWise's Phase 2 registry and domain bounds.
 */
export function normalizeExtractedWorkloads(
  rawPayload: RawLlmExtractionPayload,
): NormalizedExtractionResponse {
  const candidates: ExtractedWorkloadCandidate[] = rawPayload.workloads.map(
    (item, index) => {
      const warnings = [...item.warnings];
      const initialProvider = normalizeProvider(item.provider, warnings);
      const { provider, modelId } = normalizeModel(
        item.modelId,
        initialProvider,
        warnings,
      );

      return {
        tempId: `ai_draft_${index + 1}`,
        label: {
          value: item.label.value,
          status:
            item.label.value && item.label.status !== "missing"
              ? item.label.status
              : "missing",
          note: item.label.note,
        },
        provider,
        modelId,
        monthlyRequests: normalizeNonNegativeNumber(
          item.monthlyRequests,
          "Monthly requests",
          warnings,
        ),
        avgInputTokens: normalizeNonNegativeNumber(
          item.avgInputTokens,
          "Average input tokens",
          warnings,
        ),
        avgOutputTokens: normalizeNonNegativeNumber(
          item.avgOutputTokens,
          "Average output tokens",
          warnings,
        ),
        taskType: normalizeTaskType(item.taskType, warnings),
        qualityRequirement: normalizeQuality(item.qualityRequirement, warnings),
        repeatedPrefixSharePct: normalizePercentage(
          item.repeatedPrefixSharePct,
          "Repeated prefix share",
          warnings,
        ),
        batchEligibleSharePct: normalizePercentage(
          item.batchEligibleSharePct,
          "Batch-eligible share",
          warnings,
        ),
        warnings: Array.from(new Set(warnings)),
      };
    },
  );

  return {
    workloads: candidates,
    globalWarnings: rawPayload.globalWarnings,
  };
}

export function extractJsonFromModelText(rawText: string): unknown {
  const trimmed = rawText.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;
  return JSON.parse(candidate);
}
