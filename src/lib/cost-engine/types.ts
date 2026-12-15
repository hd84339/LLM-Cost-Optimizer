import type {
  LlmProviderId,
  ModelAvailabilityStatus,
  QualityPlacementConfidence,
  QualityRequirement,
  QualityTier,
  TaskType,
  WorkloadLine,
} from "@/types";

export interface ModelComparisonOption {
  readonly provider: LlmProviderId;
  readonly providerName: string;
  readonly modelId: string;
  readonly displayName: string;
  readonly qualityTier: QualityTier;
  readonly taskTier: QualityTier;
  readonly confidence: QualityPlacementConfidence;
  readonly estimatedMonthlyCostUsd: number;
  readonly savingsVsBaselineUsd: number;
  readonly strengths: string;
  readonly tradeoffs: string;
  readonly reason: string;
  readonly isCurrentModel: boolean;
}

export interface LeverBreakdown {
  readonly modelDowngradeUsd: number;
  readonly promptCachingUsd: number;
  readonly batchProcessingUsd: number;
  readonly routingUsd: number;
  readonly meterlineCommittedUsd: number;
}

export interface RoutingAssumption {
  readonly applied: boolean;
  readonly easyTrafficSharePct: number;
  readonly targetModelId: string | null;
  readonly targetProvider: LlmProviderId | null;
  readonly reasoning: string;
}

export interface MeterlineAssumption {
  readonly applied: boolean;
  readonly discountPct: number;
  readonly label: string;
}

export interface WorkloadOptimizationResult {
  readonly workloadId: string;
  readonly label: string;
  readonly currentProvider: LlmProviderId;
  readonly currentProviderName: string;
  readonly currentModelId: string;
  readonly currentModelName: string;
  readonly currentAvailabilityStatus: ModelAvailabilityStatus;
  readonly taskType: TaskType;
  readonly qualityRequirement: QualityRequirement;
  readonly monthlyRequests: number;
  readonly monthlyInputTokens: number;
  readonly monthlyOutputTokens: number;
  readonly pricingAvailable: boolean;
  readonly baselineInputCostUsd: number;
  readonly baselineOutputCostUsd: number;
  readonly baselineMonthlyCostUsd: number;
  readonly recommendedProvider: LlmProviderId | null;
  readonly recommendedProviderName: string | null;
  readonly recommendedModelId: string | null;
  readonly recommendedModelName: string | null;
  readonly recommendedQualityTier: QualityTier | null;
  readonly optimizedBeforeMeterlineUsd: number;
  readonly optimizedWithMeterlineUsd: number;
  readonly directSavingsUsd: number;
  readonly totalSavingsWithMeterlineUsd: number;
  readonly savingsPctBeforeMeterline: number;
  readonly savingsPctWithMeterline: number;
  readonly levers: LeverBreakdown;
  readonly routingAssumption: RoutingAssumption;
  readonly meterlineAssumption: MeterlineAssumption;
  readonly topModelOptions: readonly ModelComparisonOption[];
  readonly explanation: string;
  readonly notes: readonly string[];
}

export interface PortfolioOptimizationSummary {
  readonly calculatedAt: string;
  readonly workloadCount: number;
  readonly pricedWorkloadCount: number;
  readonly unpricedWorkloadCount: number;
  readonly totalMonthlyRequests: number;
  readonly baselineMonthlyCostUsd: number;
  readonly optimizedBeforeMeterlineUsd: number;
  readonly optimizedWithMeterlineUsd: number;
  readonly monthlyDirectSavingsUsd: number;
  readonly monthlyTotalSavingsWithMeterlineUsd: number;
  readonly annualDirectSavingsUsd: number;
  readonly annualTotalSavingsWithMeterlineUsd: number;
  readonly directSavingsPct: number;
  readonly totalSavingsPctWithMeterline: number;
  readonly levers: LeverBreakdown;
  readonly meterlineAssumption: MeterlineAssumption;
  readonly workloads: readonly WorkloadOptimizationResult[];
}
