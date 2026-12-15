import type {
  LeverBreakdown,
  ModelComparisonOption,
  PortfolioOptimizationSummary,
  RoutingAssumption,
  WorkloadOptimizationResult,
} from "@/lib/cost-engine/types";
import { getModelById, getProviderById } from "@/lib/models/registry";
import {
  getAvailablePricedModels,
  getPricingRecord,
} from "@/lib/pricing/registry";
import {
  getTaskPlacement,
  isModelEligibleForRequirement,
} from "@/lib/recommendations/quality-tiers";
import { workloadLineSchema } from "@/lib/validation/workload";
import type { ModelPricingRecord, TaskType, WorkloadLine } from "@/types";

export const METERLINE_COMMITTED_DISCOUNT_PCT = 20;
export const METERLINE_ASSUMPTION_LABEL =
  "Assignment assumption: flat 20% committed-capacity discount on remaining eligible spend (not an independently verified commercial offer).";

/**
 * Conservative assumed percentage of routine queries eligible for routing
 * to an efficient model when quality requirements permit.
 */
export const ROUTING_EASY_TRAFFIC_SHARE_PCT = 30;

/**
 * Conservative steady-state hit efficiency assumed on repeated prefix tokens
 * after accounting for periodic cache TTL refreshes.
 */
const ASSUMED_CACHE_HIT_EFFICIENCY = 0.9;
const ASSUMED_CACHE_WARM_EVENTS_PER_MONTH = 720; // ~1 refresh/hour across 30 days

function roundUsd(value: number): number {
  if (!Number.isFinite(value) || value <= 0) {
    return 0;
  }
  return Math.round(value * 100) / 100;
}

function roundPct(value: number): number {
  if (!Number.isFinite(value) || value <= 0) {
    return 0;
  }
  return Math.round(value * 10) / 10;
}

function resolveStandardRates(
  pricing: ModelPricingRecord,
  avgInputTokens: number,
): { readonly inputPer1M: number; readonly outputPer1M: number } | null {
  const std = pricing.standardPricing;
  if (!std) {
    return null;
  }
  if (
    std.longContextThresholdTokens &&
    avgInputTokens > std.longContextThresholdTokens &&
    std.longContextInputPer1M !== undefined &&
    std.longContextOutputPer1M !== undefined
  ) {
    return {
      inputPer1M: std.longContextInputPer1M,
      outputPer1M: std.longContextOutputPer1M,
    };
  }
  return {
    inputPer1M: std.inputPer1M,
    outputPer1M: std.outputPer1M,
  };
}

function computeModelStandardMonthlyCost(params: {
  readonly pricing: ModelPricingRecord;
  readonly monthlyInputTokens: number;
  readonly monthlyOutputTokens: number;
  readonly avgInputTokens: number;
}): { readonly inputCost: number; readonly outputCost: number; readonly total: number } | null {
  const rates = resolveStandardRates(params.pricing, params.avgInputTokens);
  if (!rates) {
    return null;
  }
  const inputCost = (params.monthlyInputTokens / 1_000_000) * rates.inputPer1M;
  const outputCost = (params.monthlyOutputTokens / 1_000_000) * rates.outputPer1M;
  return {
    inputCost,
    outputCost,
    total: inputCost + outputCost,
  };
}

function computeCachingSavingsForModel(params: {
  readonly pricing: ModelPricingRecord;
  readonly workload: WorkloadLine;
  readonly currentInputCost: number;
  readonly trafficFraction: number;
  readonly notes: string[];
}): number {
  const { pricing, workload, currentInputCost, trafficFraction, notes } = params;
  const caching = pricing.promptCaching;

  if (!caching.supported || workload.repeatedPrefixSharePct <= 0 || trafficFraction <= 0) {
    if (workload.repeatedPrefixSharePct > 0 && !caching.supported) {
      notes.push(
        `Prompt caching is not supported or verified for ${pricing.displayName}; caching savings set to $0.`,
      );
    }
    return 0;
  }

  const repeatedPrefixTokensPerReq =
    workload.avgInputTokens * (workload.repeatedPrefixSharePct / 100);

  if (
    caching.minTokens !== null &&
    repeatedPrefixTokensPerReq < caching.minTokens
  ) {
    notes.push(
      `Repeated prefix (~${Math.round(repeatedPrefixTokensPerReq)} tokens) is below ${pricing.displayName}'s ${caching.minTokens}-token cache minimum.`,
    );
    return 0;
  }

  const rates = resolveStandardRates(pricing, workload.avgInputTokens);
  if (!rates || rates.inputPer1M <= 0) {
    return 0;
  }

  let effectiveDiscountRatio = 0;
  if (caching.cacheReadPer1M !== null) {
    // Handle Anthropic Haiku >100K jump cleanly: scale cache read by same tier ratio if >100K
    const effectiveCacheRead =
      pricing.standardPricing?.longContextThresholdTokens &&
      workload.avgInputTokens > pricing.standardPricing.longContextThresholdTokens
        ? caching.cacheReadPer1M *
          (rates.inputPer1M / pricing.standardPricing.inputPer1M)
        : caching.cacheReadPer1M;
    effectiveDiscountRatio = Math.max(
      0,
      Math.min(1, 1 - effectiveCacheRead / rates.inputPer1M),
    );
  } else if (caching.discountPct !== null) {
    effectiveDiscountRatio = Math.max(0, Math.min(1, caching.discountPct / 100));
  } else {
    return 0;
  }

  const eligibleInputCost =
    currentInputCost *
    (workload.repeatedPrefixSharePct / 100) *
    trafficFraction;

  const grossSavings =
    eligibleInputCost * effectiveDiscountRatio * ASSUMED_CACHE_HIT_EFFICIENCY;

  // Subtract explicit cache write/storage amortization where provider documents them.
  let overheadCost = 0;
  if (caching.cacheWrite5mPer1M !== null) {
    const writeTokensPerMonth =
      repeatedPrefixTokensPerReq * ASSUMED_CACHE_WARM_EVENTS_PER_MONTH * trafficFraction;
    const writePremium = Math.max(0, caching.cacheWrite5mPer1M - rates.inputPer1M);
    overheadCost += (writeTokensPerMonth / 1_000_000) * writePremium;
  }
  if (caching.storagePer1MPerHour !== null) {
    const cachedMillions = repeatedPrefixTokensPerReq / 1_000_000;
    overheadCost += cachedMillions * caching.storagePer1MPerHour * 24 * 30;
  }

  const netSavings = Math.max(0, Math.min(eligibleInputCost, grossSavings - overheadCost));
  return netSavings;
}

function computeBatchSavingsForModel(params: {
  readonly pricing: ModelPricingRecord;
  readonly workload: WorkloadLine;
  readonly remainingInputCost: number;
  readonly remainingOutputCost: number;
  readonly notes: string[];
}): number {
  const { pricing, workload, remainingInputCost, remainingOutputCost, notes } =
    params;

  if (workload.batchEligibleSharePct <= 0) {
    return 0;
  }

  if (!pricing.batchPricing.supported) {
    notes.push(
      `${pricing.displayName} does not expose a separate Batch API tier; batch savings set to $0.`,
    );
    return 0;
  }

  const batchFraction = workload.batchEligibleSharePct / 100;
  const rates = resolveStandardRates(pricing, workload.avgInputTokens);
  if (!rates) {
    return 0;
  }

  let discountRatio = 0;
  if (
    pricing.batchPricing.batchInputPer1M !== null &&
    pricing.batchPricing.batchOutputPer1M !== null
  ) {
    const baseTotal = remainingInputCost + remainingOutputCost;
    if (baseTotal <= 0) {
      return 0;
    }
    const inputRatio = 1 - pricing.batchPricing.batchInputPer1M / rates.inputPer1M;
    const outputRatio = 1 - pricing.batchPricing.batchOutputPer1M / rates.outputPer1M;
    const weighted =
      (remainingInputCost * Math.max(0, inputRatio) +
        remainingOutputCost * Math.max(0, outputRatio)) /
      baseTotal;
    discountRatio = Math.max(0, Math.min(1, weighted));
  } else if (pricing.batchPricing.discountPct !== null) {
    discountRatio = Math.max(0, Math.min(1, pricing.batchPricing.discountPct / 100));
  } else {
    return 0;
  }

  if (pricing.batchPricing.stacksWithCaching === false && pricing.promptCaching.supported) {
    notes.push(
      `${pricing.displayName} batch discount does not stack with prompt caching; caching and batch were applied to disjoint traffic slices.`,
    );
  }

  return (remainingInputCost + remainingOutputCost) * batchFraction * discountRatio;
}

function buildComparisonOptions(params: {
  readonly workload: WorkloadLine;
  readonly monthlyInputTokens: number;
  readonly monthlyOutputTokens: number;
  readonly baselineMonthlyCostUsd: number;
  readonly candidates: readonly ModelPricingRecord[];
}): readonly ModelComparisonOption[] {
  const {
    workload,
    monthlyInputTokens,
    monthlyOutputTokens,
    baselineMonthlyCostUsd,
    candidates,
  } = params;

  const scored = candidates
    .map((candidate) => {
      const cost = computeModelStandardMonthlyCost({
        pricing: candidate,
        monthlyInputTokens,
        monthlyOutputTokens,
        avgInputTokens: workload.avgInputTokens,
      });
      const placement = getTaskPlacement(
        candidate.provider,
        candidate.modelId,
        workload.taskType,
      );
      if (!cost || !placement) {
        return null;
      }

      const providerMeta = getProviderById(candidate.provider);
      const isCurrent =
        candidate.provider === workload.provider &&
        candidate.modelId === workload.modelId;
      const savingsVsBaseline = isCurrent
        ? 0
        : Math.max(0, baselineMonthlyCostUsd - cost.total);

      return {
        provider: candidate.provider,
        providerName: providerMeta?.name ?? candidate.provider,
        modelId: candidate.modelId,
        displayName: candidate.displayName,
        qualityTier: candidate.qualityTier,
        taskTier: placement.tier,
        confidence: placement.confidence,
        estimatedMonthlyCostUsd: roundUsd(cost.total),
        savingsVsBaselineUsd: roundUsd(savingsVsBaseline),
        strengths: placement.evidenceSummary,
        tradeoffs: placement.limitations,
        reason: isCurrent
          ? "Current baseline model."
          : `Meets "${workload.qualityRequirement.replaceAll("_", " ")}" for ${workload.taskType.replaceAll("_", " ")} at lower token cost.`,
        isCurrentModel: isCurrent,
        _rawCost: cost.total,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => a._rawCost - b._rawCost);

  return scored.slice(0, 3).map((item) => {
    const { _rawCost, ...rest } = item;
    void _rawCost;
    return rest;
  });
}

function buildExplanation(params: {
  readonly workload: WorkloadLine;
  readonly currentModelName: string;
  readonly recommendedModelName: string | null;
  readonly levers: LeverBreakdown;
  readonly pricingAvailable: boolean;
  readonly replacementHint?: string;
}): string {
  const {
    workload,
    currentModelName,
    recommendedModelName,
    levers,
    pricingAvailable,
    replacementHint,
  } = params;

  if (!pricingAvailable) {
    return replacementHint
      ? `${currentModelName} lacks active self-serve pricing; migrate to ${replacementHint} for live cost modeling.`
      : `${currentModelName} does not have verified public pay-as-you-go pricing.`;
  }

  const parts: string[] = [];
  if (levers.modelDowngradeUsd > 0 && recommendedModelName) {
    parts.push(`switching to ${recommendedModelName}`);
  }
  if (levers.promptCachingUsd > 0) {
    parts.push("caching repeated prompt prefixes");
  }
  if (levers.batchProcessingUsd > 0) {
    parts.push(`moving ${workload.batchEligibleSharePct}% of volume to batch`);
  }
  if (levers.routingUsd > 0) {
    parts.push("routing routine queries to an efficient tier");
  }

  if (parts.length === 0) {
    return `${currentModelName} is already cost-efficient for your current quality and latency constraints.`;
  }

  return `Projected direct savings come from ${parts.join(", ")}.`;
}

export function calculateWorkloadOptimization(
  inputWorkload: WorkloadLine,
  options?: {
    readonly includeMeterlineDiscount?: boolean;
    readonly allowModelDowngrade?: boolean;
  },
): WorkloadOptimizationResult {
  const parsed = workloadLineSchema.safeParse(inputWorkload);
  if (!parsed.success) {
    throw new Error(
      `Invalid workload provided to cost engine: ${parsed.error.issues[0]?.message ?? "unknown error"}`,
    );
  }

  const workload = parsed.data;
  const includeMeterline = options?.includeMeterlineDiscount ?? true;
  const allowModelDowngrade = options?.allowModelDowngrade ?? true;
  const notes: string[] = [];

  const providerMeta = getProviderById(workload.provider);
  const catalogEntry = getModelById(workload.provider, workload.modelId);
  const currentPricing = getPricingRecord(workload.provider, workload.modelId);

  const monthlyInputTokens = workload.monthlyRequests * workload.avgInputTokens;
  const monthlyOutputTokens =
    workload.monthlyRequests * workload.avgOutputTokens;

  const currentModelName =
    catalogEntry?.displayName ?? currentPricing?.displayName ?? workload.modelId;
  const currentAvailability =
    catalogEntry?.availabilityStatus ??
    currentPricing?.availabilityStatus ??
    "unverified";

  const baselineBreakdown = currentPricing
    ? computeModelStandardMonthlyCost({
        pricing: currentPricing,
        monthlyInputTokens,
        monthlyOutputTokens,
        avgInputTokens: workload.avgInputTokens,
      })
    : null;

  if (!currentPricing || !baselineBreakdown) {
    notes.push(
      currentPricing?.pricingNotes ??
        "Current model does not have verified public pay-as-you-go pricing.",
    );
    return {
      workloadId: workload.id,
      label: workload.label,
      currentProvider: workload.provider,
      currentProviderName: providerMeta?.name ?? workload.provider,
      currentModelId: workload.modelId,
      currentModelName,
      currentAvailabilityStatus: currentAvailability,
      taskType: workload.taskType,
      qualityRequirement: workload.qualityRequirement,
      monthlyRequests: workload.monthlyRequests,
      monthlyInputTokens,
      monthlyOutputTokens,
      pricingAvailable: false,
      baselineInputCostUsd: 0,
      baselineOutputCostUsd: 0,
      baselineMonthlyCostUsd: 0,
      recommendedProvider: null,
      recommendedProviderName: null,
      recommendedModelId: null,
      recommendedModelName: null,
      recommendedQualityTier: null,
      optimizedBeforeMeterlineUsd: 0,
      optimizedWithMeterlineUsd: 0,
      directSavingsUsd: 0,
      totalSavingsWithMeterlineUsd: 0,
      savingsPctBeforeMeterline: 0,
      savingsPctWithMeterline: 0,
      levers: {
        modelDowngradeUsd: 0,
        promptCachingUsd: 0,
        batchProcessingUsd: 0,
        routingUsd: 0,
        meterlineCommittedUsd: 0,
      },
      routingAssumption: {
        applied: false,
        easyTrafficSharePct: 0,
        targetModelId: null,
        targetProvider: null,
        reasoning: "Pricing unavailable for baseline model.",
      },
      meterlineAssumption: {
        applied: false,
        discountPct: METERLINE_COMMITTED_DISCOUNT_PCT,
        label: METERLINE_ASSUMPTION_LABEL,
      },
      topModelOptions: [],
      explanation: buildExplanation({
        workload,
        currentModelName,
        recommendedModelName: null,
        levers: {
          modelDowngradeUsd: 0,
          promptCachingUsd: 0,
          batchProcessingUsd: 0,
          routingUsd: 0,
          meterlineCommittedUsd: 0,
        },
        pricingAvailable: false,
        replacementHint: catalogEntry?.replacementModelId,
      }),
      notes,
    };
  }

  // Step 1: Baseline cost
  const baselineInputCost = baselineBreakdown.inputCost;
  const baselineOutputCost = baselineBreakdown.outputCost;
  const baselineCost = baselineBreakdown.total;

  // Step 2: Eligible model evaluation (respecting taskType & qualityRequirement)
  const allPriced = getAvailablePricedModels();
  const eligibleCandidates = allPriced.filter((candidate) =>
    isModelEligibleForRequirement(
      candidate.provider,
      candidate.modelId,
      workload.taskType,
      workload.qualityRequirement,
    ),
  );

  // Never force a switch if no eligible candidate is cheaper than current model.
  const pricedCandidates = eligibleCandidates
    .map((candidate) => ({
      record: candidate,
      cost: computeModelStandardMonthlyCost({
        pricing: candidate,
        monthlyInputTokens,
        monthlyOutputTokens,
        avgInputTokens: workload.avgInputTokens,
      }),
    }))
    .filter(
      (item): item is { record: ModelPricingRecord; cost: NonNullable<typeof item.cost> } =>
        item.cost !== null,
    )
    .sort((a, b) => a.cost.total - b.cost.total);

  const cheapestEligible = pricedCandidates[0];
  const shouldSwitchModel =
    allowModelDowngrade &&
    cheapestEligible !== undefined &&
    cheapestEligible.cost.total + 0.0001 < baselineCost;

  const activeModelPricing = shouldSwitchModel
    ? cheapestEligible.record
    : currentPricing;
  const activeCostBreakdown = shouldSwitchModel
    ? cheapestEligible.cost
    : baselineBreakdown;

  const modelDowngradeSavings = shouldSwitchModel
    ? Math.max(0, baselineCost - activeCostBreakdown.total)
    : 0;

  let remainingInputCost = activeCostBreakdown.inputCost;
  let remainingOutputCost = activeCostBreakdown.outputCost;

  // Step 3: Prompt caching on remaining post-downgrade spend
  // If provider forbids stacking batch and caching (Groq), only apply caching to non-batch slice.
  const nonStackingGroq =
    activeModelPricing.batchPricing.stacksWithCaching === false &&
    workload.batchEligibleSharePct > 0 &&
    activeModelPricing.batchPricing.supported;
  const cacheTrafficFraction = nonStackingGroq
    ? Math.max(0, 1 - workload.batchEligibleSharePct / 100)
    : 1;

  const promptCachingSavings = computeCachingSavingsForModel({
    pricing: activeModelPricing,
    workload,
    currentInputCost: remainingInputCost,
    trafficFraction: cacheTrafficFraction,
    notes,
  });
  remainingInputCost = Math.max(0, remainingInputCost - promptCachingSavings);

  // Step 4: Batch processing on remaining post-cache spend
  const batchSavings = computeBatchSavingsForModel({
    pricing: activeModelPricing,
    workload,
    remainingInputCost,
    remainingOutputCost,
    notes,
  });

  const postCacheTotal = remainingInputCost + remainingOutputCost;
  const postBatchScale =
    postCacheTotal > 0 ? Math.max(0, (postCacheTotal - batchSavings) / postCacheTotal) : 1;
  remainingInputCost *= postBatchScale;
  remainingOutputCost *= postBatchScale;
  const postBatchTotal = remainingInputCost + remainingOutputCost;

  // Step 5: Routing on remaining non-batched traffic (when qualityRequirement permits efficient tier)
  let routingSavings = 0;
  let routingAssumption: RoutingAssumption = {
    applied: false,
    easyTrafficSharePct: 0,
    targetModelId: null,
    targetProvider: null,
    reasoning:
      workload.qualityRequirement === "must_stay_frontier"
        ? "Routing to smaller non-frontier models is disabled because quality requirement is set to 'Must stay frontier'."
        : "Selected model is already at or below the cheapest efficient tier for this task.",
  };

  if (
    workload.qualityRequirement !== "must_stay_frontier" &&
    postBatchTotal > 0
  ) {
    const efficientCandidates = allPriced
      .filter((candidate) => {
        const placement = getTaskPlacement(
          candidate.provider,
          candidate.modelId,
          workload.taskType,
        );
        return (
          placement?.tier === "efficient" &&
          isModelEligibleForRequirement(
            candidate.provider,
            candidate.modelId,
            workload.taskType,
            workload.qualityRequirement,
          )
        );
      })
      .map((candidate) => ({
        record: candidate,
        cost: computeModelStandardMonthlyCost({
          pricing: candidate,
          monthlyInputTokens,
          monthlyOutputTokens,
          avgInputTokens: workload.avgInputTokens,
        }),
      }))
      .filter(
        (item): item is { record: ModelPricingRecord; cost: NonNullable<typeof item.cost> } =>
          item.cost !== null,
      )
      .sort((a, b) => a.cost.total - b.cost.total);

    const cheapestEfficient = efficientCandidates[0];
    const nonBatchShare = Math.max(0, 1 - workload.batchEligibleSharePct / 100);
    if (
      cheapestEfficient &&
      nonBatchShare > 0 &&
      cheapestEfficient.record.modelId !== activeModelPricing.modelId &&
      cheapestEfficient.cost.total < activeCostBreakdown.total
    ) {
      const routableFraction =
        (ROUTING_EASY_TRAFFIC_SHARE_PCT / 100) * nonBatchShare;
      const relativeCostRatio =
        cheapestEfficient.cost.total / activeCostBreakdown.total;
      routingSavings = Math.max(
        0,
        postBatchTotal * routableFraction * (1 - relativeCostRatio),
      );
      routingAssumption = {
        applied: routingSavings > 0,
        easyTrafficSharePct: ROUTING_EASY_TRAFFIC_SHARE_PCT,
        targetModelId: cheapestEfficient.record.modelId,
        targetProvider: cheapestEfficient.record.provider,
        reasoning: `Assumes ${ROUTING_EASY_TRAFFIC_SHARE_PCT}% of non-batched routine requests can route to ${cheapestEfficient.record.displayName}. Heuristic estimate—not experimentally evaluated on your prompts.`,
      };
    }
  }

  const optimizedBeforeMeterline = Math.max(0, postBatchTotal - routingSavings);
  const directSavings = Math.max(0, baselineCost - optimizedBeforeMeterline);

  // Step 6: Meterline assumed 20% committed-capacity discount on remaining spend
  const meterlineDiscountUsd = includeMeterline
    ? optimizedBeforeMeterline * (METERLINE_COMMITTED_DISCOUNT_PCT / 100)
    : 0;
  const optimizedWithMeterline = Math.max(
    0,
    optimizedBeforeMeterline - meterlineDiscountUsd,
  );

  // Round levers so sum of direct levers reconciles accurately with direct savings
  const roundedDowngrade = roundUsd(modelDowngradeSavings);
  const roundedCaching = roundUsd(promptCachingSavings);
  const roundedBatch = roundUsd(batchSavings);
  const roundedRouting = roundUsd(routingSavings);
  const roundedMeterline = roundUsd(meterlineDiscountUsd);

  const roundedBaseline = roundUsd(baselineCost);
  const roundedOptimizedBefore = roundUsd(optimizedBeforeMeterline);
  const roundedDirectSavings = roundUsd(
    Math.max(0, roundedBaseline - roundedOptimizedBefore),
  );
  const roundedOptimizedWithMeterline = roundUsd(optimizedWithMeterline);
  const roundedTotalWithMeterline = roundUsd(
    Math.max(0, roundedBaseline - roundedOptimizedWithMeterline),
  );

  const levers: LeverBreakdown = {
    modelDowngradeUsd: roundedDowngrade,
    promptCachingUsd: roundedCaching,
    batchProcessingUsd: roundedBatch,
    routingUsd: roundedRouting,
    meterlineCommittedUsd: roundedMeterline,
  };

  const topModelOptions = buildComparisonOptions({
    workload,
    monthlyInputTokens,
    monthlyOutputTokens,
    baselineMonthlyCostUsd: baselineCost,
    candidates: eligibleCandidates,
  });

  const recProviderMeta = getProviderById(activeModelPricing.provider);
  const recPlacement = getTaskPlacement(
    activeModelPricing.provider,
    activeModelPricing.modelId,
    workload.taskType,
  );

  if (
    activeModelPricing.provider === "deepseek" &&
    currentPricing.standardPricing?.offPeak
  ) {
    notes.push(
      "DeepSeek baseline uses Peak UTC rates; shifting traffic to Off-Peak UTC windows yields an additional 50% reduction.",
    );
  }

  return {
    workloadId: workload.id,
    label: workload.label,
    currentProvider: workload.provider,
    currentProviderName: providerMeta?.name ?? workload.provider,
    currentModelId: workload.modelId,
    currentModelName,
    currentAvailabilityStatus: currentAvailability,
    taskType: workload.taskType,
    qualityRequirement: workload.qualityRequirement,
    monthlyRequests: workload.monthlyRequests,
    monthlyInputTokens,
    monthlyOutputTokens,
    pricingAvailable: true,
    baselineInputCostUsd: roundUsd(baselineInputCost),
    baselineOutputCostUsd: roundUsd(baselineOutputCost),
    baselineMonthlyCostUsd: roundedBaseline,
    recommendedProvider: activeModelPricing.provider,
    recommendedProviderName:
      recProviderMeta?.name ?? activeModelPricing.provider,
    recommendedModelId: activeModelPricing.modelId,
    recommendedModelName: activeModelPricing.displayName,
    recommendedQualityTier:
      recPlacement?.tier ?? activeModelPricing.qualityTier,
    optimizedBeforeMeterlineUsd: roundedOptimizedBefore,
    optimizedWithMeterlineUsd: roundedOptimizedWithMeterline,
    directSavingsUsd: roundedDirectSavings,
    totalSavingsWithMeterlineUsd: roundedTotalWithMeterline,
    savingsPctBeforeMeterline:
      roundedBaseline > 0
        ? roundPct((roundedDirectSavings / roundedBaseline) * 100)
        : 0,
    savingsPctWithMeterline:
      roundedBaseline > 0
        ? roundPct((roundedTotalWithMeterline / roundedBaseline) * 100)
        : 0,
    levers,
    routingAssumption,
    meterlineAssumption: {
      applied: includeMeterline,
      discountPct: METERLINE_COMMITTED_DISCOUNT_PCT,
      label: METERLINE_ASSUMPTION_LABEL,
    },
    topModelOptions,
    explanation: buildExplanation({
      workload,
      currentModelName,
      recommendedModelName: activeModelPricing.displayName,
      levers,
      pricingAvailable: true,
    }),
    notes,
  };
}

export function calculatePortfolioOptimization(
  workloads: readonly WorkloadLine[],
  options?: { readonly includeMeterlineDiscount?: boolean },
): PortfolioOptimizationSummary {
  const results = workloads.map((workload) =>
    calculateWorkloadOptimization(workload, options),
  );

  const baselineMonthly = roundUsd(
    results.reduce((sum, item) => sum + item.baselineMonthlyCostUsd, 0),
  );
  const optimizedBefore = roundUsd(
    results.reduce((sum, item) => sum + item.optimizedBeforeMeterlineUsd, 0),
  );
  const optimizedWithMeterline = roundUsd(
    results.reduce((sum, item) => sum + item.optimizedWithMeterlineUsd, 0),
  );

  const directSavings = roundUsd(Math.max(0, baselineMonthly - optimizedBefore));
  const totalWithMeterline = roundUsd(
    Math.max(0, baselineMonthly - optimizedWithMeterline),
  );

  const levers: LeverBreakdown = {
    modelDowngradeUsd: roundUsd(
      results.reduce((sum, item) => sum + item.levers.modelDowngradeUsd, 0),
    ),
    promptCachingUsd: roundUsd(
      results.reduce((sum, item) => sum + item.levers.promptCachingUsd, 0),
    ),
    batchProcessingUsd: roundUsd(
      results.reduce((sum, item) => sum + item.levers.batchProcessingUsd, 0),
    ),
    routingUsd: roundUsd(
      results.reduce((sum, item) => sum + item.levers.routingUsd, 0),
    ),
    meterlineCommittedUsd: roundUsd(
      results.reduce((sum, item) => sum + item.levers.meterlineCommittedUsd, 0),
    ),
  };

  const pricedCount = results.filter((item) => item.pricingAvailable).length;

  return {
    calculatedAt: new Date().toISOString(),
    workloadCount: results.length,
    pricedWorkloadCount: pricedCount,
    unpricedWorkloadCount: results.length - pricedCount,
    totalMonthlyRequests: results.reduce(
      (sum, item) => sum + item.monthlyRequests,
      0,
    ),
    baselineMonthlyCostUsd: baselineMonthly,
    optimizedBeforeMeterlineUsd: optimizedBefore,
    optimizedWithMeterlineUsd: optimizedWithMeterline,
    monthlyDirectSavingsUsd: directSavings,
    monthlyTotalSavingsWithMeterlineUsd: totalWithMeterline,
    annualDirectSavingsUsd: roundUsd(directSavings * 12),
    annualTotalSavingsWithMeterlineUsd: roundUsd(totalWithMeterline * 12),
    directSavingsPct:
      baselineMonthly > 0 ? roundPct((directSavings / baselineMonthly) * 100) : 0,
    totalSavingsPctWithMeterline:
      baselineMonthly > 0
        ? roundPct((totalWithMeterline / baselineMonthly) * 100)
        : 0,
    levers,
    meterlineAssumption: {
      applied: options?.includeMeterlineDiscount ?? true,
      discountPct: METERLINE_COMMITTED_DISCOUNT_PCT,
      label: METERLINE_ASSUMPTION_LABEL,
    },
    workloads: results,
  };
}

export type { TaskType };
