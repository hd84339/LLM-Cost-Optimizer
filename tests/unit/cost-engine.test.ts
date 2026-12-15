// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  calculatePortfolioOptimization,
  calculateWorkloadOptimization,
  METERLINE_COMMITTED_DISCOUNT_PCT,
} from "@/lib/cost-engine/calculator";
import { createDefaultWorkload } from "@/lib/validation/workload";

describe("Phase 5 deterministic cost engine", () => {
  it("calculates baseline monthly input and output token costs accurately", () => {
    // OpenAI gpt-6.2-astra: $8.00 / 1M input, $40.00 / 1M output
    // 100,000 req * 1,000 in = 100M tokens -> $800.00
    // 100,000 req * 500 out = 50M tokens -> $2,000.00
    const workload = createDefaultWorkload({
      id: "wl_baseline",
      provider: "openai",
      modelId: "gpt-6.2-astra",
      monthlyRequests: 100000,
      avgInputTokens: 1000,
      avgOutputTokens: 500,
      taskType: "code_generation",
      qualityRequirement: "must_stay_frontier",
      repeatedPrefixSharePct: 0,
      batchEligibleSharePct: 0,
    });

    const result = calculateWorkloadOptimization(workload);
    expect(result.pricingAvailable).toBe(true);
    expect(result.monthlyInputTokens).toBe(100_000_000);
    expect(result.monthlyOutputTokens).toBe(50_000_000);
    expect(result.baselineInputCostUsd).toBe(800);
    expect(result.baselineOutputCostUsd).toBe(2000);
    expect(result.baselineMonthlyCostUsd).toBe(2800);
  });

  it("applies Anthropic Haiku >100K long-context pricing tier", () => {
    // claude-haiku-5-5 > 100K tokens: $0.50 input / $2.50 output
    // 1,000 req * 120,000 in = 120M -> $60.00; 1,000 * 1,000 out = 1M -> $2.50
    const workload = createDefaultWorkload({
      id: "wl_haiku_long",
      provider: "anthropic",
      modelId: "claude-haiku-5-5",
      monthlyRequests: 1000,
      avgInputTokens: 120000,
      avgOutputTokens: 1000,
      taskType: "summarization",
      qualityRequirement: "cheapest_that_works",
      repeatedPrefixSharePct: 0,
      batchEligibleSharePct: 0,
    });

    const result = calculateWorkloadOptimization(workload);
    expect(result.baselineInputCostUsd).toBe(60);
    expect(result.baselineOutputCostUsd).toBe(2.5);
    expect(result.baselineMonthlyCostUsd).toBe(62.5);
  });

  it("recommends eligible lower-cost models while respecting quality constraints and returning up to 3 options", () => {
    const frontierLocked = createDefaultWorkload({
      id: "wl_frontier",
      provider: "openai",
      modelId: "gpt-6.2-astra",
      monthlyRequests: 100000,
      avgInputTokens: 1000,
      avgOutputTokens: 500,
      taskType: "code_generation",
      qualityRequirement: "must_stay_frontier",
      repeatedPrefixSharePct: 0,
      batchEligibleSharePct: 0,
    });

    const frontierRes = calculateWorkloadOptimization(frontierLocked);
    expect(frontierRes.recommendedQualityTier).toBe("frontier");
    expect(frontierRes.topModelOptions.length).toBeGreaterThanOrEqual(1);
    expect(frontierRes.topModelOptions.length).toBeLessThanOrEqual(3);
    for (const option of frontierRes.topModelOptions) {
      expect(option.taskTier).toBe("frontier");
    }

    const flexible = createDefaultWorkload({
      ...frontierLocked,
      id: "wl_flexible",
      qualityRequirement: "cheapest_that_works",
    });
    const flexRes = calculateWorkloadOptimization(flexible);
    expect(flexRes.levers.modelDowngradeUsd).toBeGreaterThan(
      frontierRes.levers.modelDowngradeUsd,
    );
  });

  it("enforces prompt caching minimum token thresholds and unsupported model flags", () => {
    // OpenAI requires >= 1,024 cached prefix tokens; 1,000 * 50% = 500 (< 1,024) -> $0 when keeping model.
    const belowMin = createDefaultWorkload({
      id: "wl_cache_min",
      provider: "openai",
      modelId: "gpt-6.2-astra",
      monthlyRequests: 100000,
      avgInputTokens: 1000,
      avgOutputTokens: 200,
      taskType: "code_generation",
      qualityRequirement: "must_stay_frontier",
      repeatedPrefixSharePct: 50,
      batchEligibleSharePct: 0,
    });

    const belowRes = calculateWorkloadOptimization(belowMin, {
      allowModelDowngrade: false,
    });
    expect(belowRes.levers.promptCachingUsd).toBe(0);
    expect(belowRes.notes.some((n) => /below/i.test(n))).toBe(true);

    // Mistral Small has promptCaching.supported = false -> $0 caching savings
    const unsupportedCache = createDefaultWorkload({
      id: "wl_mistral_nocache",
      provider: "mistral",
      modelId: "mistral-small-latest",
      monthlyRequests: 100000,
      avgInputTokens: 4000,
      avgOutputTokens: 200,
      taskType: "chat",
      qualityRequirement: "good_enough",
      repeatedPrefixSharePct: 80,
      batchEligibleSharePct: 0,
    });
    const mistralRes = calculateWorkloadOptimization(unsupportedCache, {
      allowModelDowngrade: false,
    });
    expect(mistralRes.levers.promptCachingUsd).toBe(0);
    expect(mistralRes.notes.some((n) => /not supported/i.test(n))).toBe(true);
  });

  it("calculates batch savings only for batch-supported models and respects DeepSeek non-batch", () => {
    const deepseekNoBatch = createDefaultWorkload({
      id: "wl_deepseek_nobatch",
      provider: "deepseek",
      modelId: "deepseek-v4-pro",
      monthlyRequests: 100000,
      avgInputTokens: 2000,
      avgOutputTokens: 500,
      taskType: "code_generation",
      qualityRequirement: "must_stay_frontier",
      repeatedPrefixSharePct: 0,
      batchEligibleSharePct: 60,
    });
    const deepseekRes = calculateWorkloadOptimization(deepseekNoBatch, {
      allowModelDowngrade: false,
    });
    expect(deepseekRes.levers.batchProcessingUsd).toBe(0);
    expect(deepseekRes.notes.some((n) => /Batch API/i.test(n))).toBe(true);

    const batchWorkload = createDefaultWorkload({
      id: "wl_batch",
      provider: "anthropic",
      modelId: "claude-opus-5-5",
      monthlyRequests: 100000,
      avgInputTokens: 2000,
      avgOutputTokens: 500,
      taskType: "rag_qa",
      qualityRequirement: "must_stay_frontier",
      repeatedPrefixSharePct: 0,
      batchEligibleSharePct: 50,
    });

    const withBatch = calculateWorkloadOptimization(batchWorkload);
    const withoutBatch = calculateWorkloadOptimization({
      ...batchWorkload,
      batchEligibleSharePct: 0,
    });

    expect(withBatch.levers.batchProcessingUsd).toBeGreaterThan(0);
    expect(withoutBatch.levers.batchProcessingUsd).toBe(0);
    expect(withBatch.optimizedBeforeMeterlineUsd).toBeLessThan(
      withoutBatch.optimizedBeforeMeterlineUsd,
    );
  });

  it("disables routing under must_stay_frontier and applies conservative routing when permitted", () => {
    const frontier = createDefaultWorkload({
      id: "wl_route_off",
      provider: "openai",
      modelId: "gpt-6.2-astra",
      monthlyRequests: 100000,
      avgInputTokens: 1500,
      avgOutputTokens: 400,
      taskType: "rag_qa",
      qualityRequirement: "must_stay_frontier",
      repeatedPrefixSharePct: 0,
      batchEligibleSharePct: 0,
    });
    const frontierRes = calculateWorkloadOptimization(frontier);
    expect(frontierRes.levers.routingUsd).toBe(0);
    expect(frontierRes.routingAssumption.applied).toBe(false);

    const balanced = createDefaultWorkload({
      ...frontier,
      id: "wl_route_on",
      qualityRequirement: "good_enough",
      // mistral-small-latest ($0.15/$0.60) or qwen or hydrogen is balanced, while ministral-3b ($0.10/$0.10) is efficient
      taskType: "classification_extraction",
    });
    const balancedRes = calculateWorkloadOptimization(balanced);
    // Recommended model may already be efficient (gpt-6-luna / ministral-3b) or route to cheapest efficient
    expect(balancedRes.optimizedBeforeMeterlineUsd).toBeLessThan(
      balancedRes.baselineMonthlyCostUsd,
    );
  });

  it("applies the assumed 20% Meterline committed-capacity discount cleanly and labels it as an assumption", () => {
    const workload = createDefaultWorkload({
      id: "wl_meterline",
      provider: "openai",
      modelId: "gpt-6.2-astra",
      monthlyRequests: 100000,
      avgInputTokens: 2000,
      avgOutputTokens: 500,
      taskType: "code_generation",
      qualityRequirement: "must_stay_frontier",
      repeatedPrefixSharePct: 0,
      batchEligibleSharePct: 0,
    });

    const withMeterline = calculateWorkloadOptimization(workload, {
      includeMeterlineDiscount: true,
    });
    const withoutMeterline = calculateWorkloadOptimization(workload, {
      includeMeterlineDiscount: false,
    });

    expect(withMeterline.meterlineAssumption.discountPct).toBe(
      METERLINE_COMMITTED_DISCOUNT_PCT,
    );
    expect(withMeterline.meterlineAssumption.label).toMatch(
      /assignment assumption/i,
    );
    expect(withMeterline.levers.meterlineCommittedUsd).toBeCloseTo(
      withMeterline.optimizedBeforeMeterlineUsd * 0.2,
      1,
    );
    expect(withoutMeterline.levers.meterlineCommittedUsd).toBe(0);
    expect(withoutMeterline.optimizedWithMeterlineUsd).toBe(
      withoutMeterline.optimizedBeforeMeterlineUsd,
    );
  });

  it("handles zero volume and unavailable/enterprise models without inventing prices", () => {
    const zeroVol = createDefaultWorkload({
      id: "wl_zero",
      provider: "openai",
      modelId: "gpt-6.2-sol",
      monthlyRequests: 0,
      avgInputTokens: 1000,
      avgOutputTokens: 200,
    });
    const zeroRes = calculateWorkloadOptimization(zeroVol);
    expect(zeroRes.baselineMonthlyCostUsd).toBe(0);
    expect(zeroRes.directSavingsUsd).toBe(0);

    const enterpriseOnly = createDefaultWorkload({
      id: "wl_enterprise",
      provider: "groq",
      modelId: "llama-3.1-8b-instant",
      monthlyRequests: 100000,
      avgInputTokens: 1000,
      avgOutputTokens: 200,
    });
    const enterpriseRes = calculateWorkloadOptimization(enterpriseOnly);
    expect(enterpriseRes.pricingAvailable).toBe(false);
    expect(enterpriseRes.baselineMonthlyCostUsd).toBe(0);
    expect(enterpriseRes.explanation).toMatch(/lacks active self-serve pricing/i);
  });

  it("throws on invalid workload input", () => {
    const badWorkload = {
      ...createDefaultWorkload(),
      monthlyRequests: -50,
    };

    expect(() => calculateWorkloadOptimization(badWorkload)).toThrow(
      /Invalid workload/i,
    );
  });

  it("prevents double-counting across model downgrade, caching, batch, and routing", () => {
    const stacked = createDefaultWorkload({
      id: "wl_no_double_count",
      provider: "openai",
      modelId: "gpt-6.2-astra",
      monthlyRequests: 500000,
      avgInputTokens: 4000,
      avgOutputTokens: 1000,
      taskType: "rag_qa",
      qualityRequirement: "good_enough",
      repeatedPrefixSharePct: 80,
      batchEligibleSharePct: 70,
    });

    const result = calculateWorkloadOptimization(stacked);
    const sumDirectLevers =
      result.levers.modelDowngradeUsd +
      result.levers.promptCachingUsd +
      result.levers.batchProcessingUsd +
      result.levers.routingUsd;

    expect(result.directSavingsUsd).toBeLessThanOrEqual(
      result.baselineMonthlyCostUsd,
    );
    expect(result.optimizedBeforeMeterlineUsd).toBeGreaterThanOrEqual(0);
    expect(sumDirectLevers).toBeCloseTo(result.directSavingsUsd, 0);
    expect(result.totalSavingsWithMeterlineUsd).toBeLessThanOrEqual(
      result.baselineMonthlyCostUsd,
    );
  });

  it("aggregates multiple workload lines cleanly in portfolio summary", () => {
    const first = createDefaultWorkload({
      id: "wl_p1",
      label: "Support chat",
      provider: "openai",
      modelId: "gpt-6.2-astra",
      monthlyRequests: 100000,
      avgInputTokens: 2000,
      avgOutputTokens: 500,
      taskType: "chat",
      qualityRequirement: "good_enough",
      repeatedPrefixSharePct: 50,
      batchEligibleSharePct: 0,
    });
    const second = createDefaultWorkload({
      id: "wl_p2",
      label: "Nightly summaries",
      provider: "anthropic",
      modelId: "claude-opus-5-5",
      monthlyRequests: 50000,
      avgInputTokens: 3000,
      avgOutputTokens: 400,
      taskType: "summarization",
      qualityRequirement: "cheapest_that_works",
      repeatedPrefixSharePct: 20,
      batchEligibleSharePct: 100,
    });

    const summary = calculatePortfolioOptimization([first, second]);
    expect(summary.workloadCount).toBe(2);
    expect(summary.pricedWorkloadCount).toBe(2);
    expect(summary.totalMonthlyRequests).toBe(150000);
    expect(summary.annualDirectSavingsUsd).toBeCloseTo(
      summary.monthlyDirectSavingsUsd * 12,
      1,
    );
    expect(summary.baselineMonthlyCostUsd).toBeCloseTo(
      summary.workloads[0]!.baselineMonthlyCostUsd +
        summary.workloads[1]!.baselineMonthlyCostUsd,
      1,
    );
  });
});
