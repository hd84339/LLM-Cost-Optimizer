import { describe, expect, it } from "vitest";
import {
  getModelById,
  getSelectableModelsForProvider,
  MODEL_CATALOG,
  PROVIDERS,
  TASK_TYPE_OPTIONS,
} from "@/lib/models/registry";
import {
  loadWorkloadsState,
  WORKLOAD_STORAGE_KEY,
  type StorageLike,
} from "@/lib/persistence/workload-storage";
import {
  getAvailablePricedModels,
  getPricingRecord,
  isPricingStale,
  MODEL_PRICING_REGISTRY,
} from "@/lib/pricing/registry";
import {
  getModelQualityProfile,
  getTaskPlacement,
  isModelEligibleForRequirement,
  MODEL_QUALITY_PROFILES,
} from "@/lib/recommendations/quality-tiers";
import {
  normalizeExtractedWorkloads,
  rawLlmExtractionPayloadSchema,
} from "@/lib/validation/ai-intake";

function makeMemoryStorage(initial: Record<string, string>): StorageLike {
  const store = new Map(Object.entries(initial));
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

describe("Phase 4 pricing registry integrity", () => {
  it("matches every pricing record to a valid provider and exact model ID in MODEL_CATALOG", () => {
    const providerSet = new Set(PROVIDERS.map((p) => p.id));
    const catalogIds = new Set(
      MODEL_CATALOG.map((m) => `${m.provider}:${m.id}`),
    );
    const pricingIds = new Set(
      MODEL_PRICING_REGISTRY.map((p) => `${p.provider}:${p.modelId}`),
    );

    expect(pricingIds.size).toBe(MODEL_PRICING_REGISTRY.length);

    for (const record of MODEL_PRICING_REGISTRY) {
      expect(providerSet.has(record.provider)).toBe(true);
      const catalogEntry = getModelById(record.provider, record.modelId);
      expect(catalogEntry).toBeDefined();
      expect(record.availabilityStatus).toBe(catalogEntry?.availabilityStatus);
    }

    // Every model in MODEL_CATALOG has an audited record in MODEL_PRICING_REGISTRY
    for (const id of catalogIds) {
      expect(pricingIds.has(id)).toBe(true);
    }
  });

  it("enforces non-negative pricing, USD/1M unit, official source URL, and checked date", () => {
    for (const record of MODEL_PRICING_REGISTRY) {
      expect(record.sourceUrl).toMatch(/^https:\/\//);
      expect(record.dateChecked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(isPricingStale(record, 30, new Date("2026-12-15T00:00:00Z"))).toBe(
        false,
      );

      if (record.standardPricing) {
        expect(record.standardPricing.currency).toBe("USD");
        expect(record.standardPricing.unit).toBe("per_1M_tokens");
        expect(record.standardPricing.inputPer1M).toBeGreaterThanOrEqual(0);
        expect(record.standardPricing.outputPer1M).toBeGreaterThanOrEqual(0);

        if (record.standardPricing.offPeak) {
          expect(record.standardPricing.offPeak.inputPer1M).toBeGreaterThanOrEqual(0);
          expect(record.standardPricing.offPeak.outputPer1M).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });

  it("handles missing prompt caching prices without inventing values", () => {
    const mistralSmall = getPricingRecord("mistral", "mistral-small-latest");
    expect(mistralSmall?.promptCaching.supported).toBe(false);
    expect(mistralSmall?.promptCaching.cacheReadPer1M).toBeNull();

    const qwenGroq = getPricingRecord("groq", "qwen/qwen3.8-27b");
    expect(qwenGroq?.promptCaching.supported).toBe(false);
    expect(qwenGroq?.promptCaching.cacheReadPer1M).toBeNull();

    const hydrogen = getPricingRecord("google", "gemini-4-hydrogen");
    expect(hydrogen?.promptCaching.supported).toBe(true);
    expect(hydrogen?.promptCaching.cacheReadPer1M).toBeNull();
  });

  it("handles missing or unsupported batch pricing accurately", () => {
    const deepseekPro = getPricingRecord("deepseek", "deepseek-v4-pro");
    expect(deepseekPro?.batchPricing.supported).toBe(false);
    expect(deepseekPro?.batchPricing.batchInputPer1M).toBeNull();
    expect(deepseekPro?.batchPricing.batchOutputPer1M).toBeNull();

    const deepseekFlash = getPricingRecord("deepseek", "deepseek-flash");
    expect(deepseekFlash?.batchPricing.supported).toBe(false);

    const groq120b = getPricingRecord("groq", "openai/gpt-oss-120b");
    expect(groq120b?.batchPricing.supported).toBe(true);
    expect(groq120b?.batchPricing.stacksWithCaching).toBe(false);
  });

  it("excludes retired, enterprise-only, and unverified models from active priced selection", () => {
    const available = getAvailablePricedModels();
    const availableIds = new Set(available.map((m) => m.modelId));

    for (const nonActiveId of [
      "gpt-4.1",
      "gpt-4.1-mini",
      "gpt-4.1-nano",
      "deepseek-chat",
      "deepseek-reasoner",
      "mistral-medium-latest",
      "llama-3.3-70b-versatile",
      "llama-3.1-8b-instant",
    ]) {
      expect(availableIds.has(nonActiveId)).toBe(false);
    }

    const selectableOpenAi = getSelectableModelsForProvider("openai").map(
      (m) => m.id,
    );
    expect(selectableOpenAi).not.toContain("gpt-4.1");
    expect(selectableOpenAi).toContain("gpt-6.2-astra");
  });
});

describe("Phase 4 model quality tiers", () => {
  it("covers every available priced model with valid catalog references and all 6 task types", () => {
    const availablePriced = getAvailablePricedModels();
    const allTasks = TASK_TYPE_OPTIONS.map((t) => t.value);

    for (const priced of availablePriced) {
      const profile = getModelQualityProfile(priced.provider, priced.modelId);
      expect(profile).toBeDefined();
      expect(getModelById(priced.provider, priced.modelId)).toBeDefined();

      for (const taskType of allTasks) {
        const placement = getTaskPlacement(
          priced.provider,
          priced.modelId,
          taskType,
        );
        expect(placement).toBeDefined();
        expect(placement?.evidenceSummary.length).toBeGreaterThan(10);
        expect(placement?.limitations.length).toBeGreaterThan(5);
        expect(placement?.sourceUrl).toMatch(/^https:\/\//);
        expect(placement?.dateChecked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    }

    for (const profile of MODEL_QUALITY_PROFILES) {
      expect(getModelById(profile.provider, profile.modelId)).toBeDefined();
    }
  });

  it("supports task-specific tier differences and requirement eligibility checks", () => {
    expect(
      isModelEligibleForRequirement(
        "openai",
        "gpt-6.2-astra",
        "code_generation",
        "must_stay_frontier",
      ),
    ).toBe(true);

    // Smallest model is not eligible when task must stay frontier
    expect(
      isModelEligibleForRequirement(
        "openai",
        "gpt-6-luna",
        "code_generation",
        "must_stay_frontier",
      ),
    ).toBe(false);

    // Same model can differ by task (e.g., gpt-6.2-sol is balanced for chat, provisional frontier for extraction)
    const solChat = getTaskPlacement("openai", "gpt-6.2-sol", "chat");
    const solExtraction = getTaskPlacement(
      "openai",
      "gpt-6.2-sol",
      "classification_extraction",
    );
    expect(solChat?.tier).toBe("balanced");
    expect(solExtraction?.tier).toBe("frontier");
    expect(solExtraction?.confidence).toBe("provisional");
  });
});

describe("Phase 2 and Phase 3 backward compatibility", () => {
  it("preserves loading existing Phase 2 workload records including legacy retired model IDs", () => {
    const storage = makeMemoryStorage({
      [WORKLOAD_STORAGE_KEY]: JSON.stringify({
        version: 1,
        activeWorkloadId: "wl_legacy_1",
        workloads: [
          {
            id: "wl_legacy_1",
            label: "Legacy DeepSeek workload",
            provider: "deepseek",
            modelId: "deepseek-chat",
            monthlyRequests: 120000,
            avgInputTokens: 900,
            avgOutputTokens: 250,
            taskType: "chat",
            qualityRequirement: "good_enough",
            repeatedPrefixSharePct: 20,
            batchEligibleSharePct: 0,
            updatedAt: "2026-12-11T10:00:00.000Z",
          },
        ],
      }),
    });

    const loaded = loadWorkloadsState(storage);
    expect(loaded.recoveredFromCorruption).toBe(false);
    expect(loaded.workloads).toHaveLength(1);
    expect(loaded.workloads[0]?.modelId).toBe("deepseek-chat");
  });

  it("recognizes active models and flags retired models in Phase 3 AI normalization", () => {
    const rawPayload = rawLlmExtractionPayloadSchema.parse({
      workloads: [
        {
          label: { value: "Active Luna", status: "explicit" },
          provider: { value: "openai", status: "explicit" },
          modelId: { value: "gpt-6-luna", status: "explicit" },
          monthlyRequests: { value: 100000, status: "explicit" },
          avgInputTokens: { value: 1000, status: "explicit" },
          avgOutputTokens: { value: 300, status: "explicit" },
          taskType: { value: "chat", status: "inferred" },
          qualityRequirement: { value: "good_enough", status: "inferred" },
          repeatedPrefixSharePct: { value: 30, status: "explicit" },
          batchEligibleSharePct: { value: null, status: "missing" },
          warnings: [],
        },
        {
          label: { value: "Legacy 4.1", status: "explicit" },
          provider: { value: "openai", status: "explicit" },
          modelId: {
            value: "gpt-4.1",
            status: "explicit",
            rawMention: "GPT-4.1",
          },
          monthlyRequests: { value: 50000, status: "explicit" },
          avgInputTokens: { value: 1000, status: "explicit" },
          avgOutputTokens: { value: 200, status: "explicit" },
          taskType: { value: "summarization", status: "explicit" },
          qualityRequirement: { value: "good_enough", status: "inferred" },
          repeatedPrefixSharePct: { value: 0, status: "missing" },
          batchEligibleSharePct: { value: 0, status: "missing" },
          warnings: [],
        },
      ],
      globalWarnings: [],
    });

    const normalized = normalizeExtractedWorkloads(rawPayload);
    expect(normalized.workloads[0]?.modelId.value).toBe("gpt-6-luna");
    expect(normalized.workloads[1]?.modelId.value).toBeNull();
    expect(normalized.workloads[1]?.modelId.status).toBe("missing");
    expect(normalized.workloads[1]?.warnings[0]).toMatch(/retired/i);
  });
});
