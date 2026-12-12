/**
 * Core domain identifiers and foundational TypeScript contracts for TokenWise.
 * Pure type definitions with zero UI or runtime dependencies.
 */

export type LlmProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "groq";

export type ModelSizeTier = "flagship" | "mid-tier" | "smallest";

export type ModelAvailabilityStatus =
  | "available"
  | "retired"
  | "enterprise_only"
  | "unverified";

export type TaskType =
  | "chat"
  | "classification_extraction"
  | "summarization"
  | "code_generation"
  | "rag_qa"
  | "agentic_multistep";

export type QualityRequirement =
  | "must_stay_frontier"
  | "good_enough"
  | "cheapest_that_works";

export type OptimizationStrategyId =
  | "model_downgrade"
  | "prompt_caching"
  | "batch_pricing"
  | "intelligent_routing"
  | "committed_capacity";

export type QualityTier = "frontier" | "balanced" | "efficient";

export type QualityPlacementConfidence =
  | "benchmark_backed"
  | "documented"
  | "provisional";

export interface ProviderMetadata {
  readonly id: LlmProviderId;
  readonly name: string;
  readonly hostingType: "first-party" | "hosted-open-weight";
  readonly description: string;
  readonly docsUrl: string;
  readonly verifiedDate: string;
}

export interface ModelCatalogEntry {
  readonly id: string;
  readonly provider: LlmProviderId;
  readonly displayName: string;
  readonly modelFamily: string;
  readonly tier: ModelSizeTier;
  readonly availabilityStatus: ModelAvailabilityStatus;
  readonly replacementModelId?: string;
  readonly summary: string;
}

export interface WorkloadLine {
  readonly id: string;
  readonly label: string;
  readonly provider: LlmProviderId;
  readonly modelId: string;
  readonly monthlyRequests: number;
  readonly avgInputTokens: number;
  readonly avgOutputTokens: number;
  readonly taskType: TaskType;
  readonly qualityRequirement: QualityRequirement;
  readonly repeatedPrefixSharePct: number;
  readonly batchEligibleSharePct: number;
  readonly updatedAt: string;
}

export interface StandardTokenPricing {
  readonly inputPer1M: number;
  readonly outputPer1M: number;
  readonly currency: "USD";
  readonly unit: "per_1M_tokens";
  readonly offPeak?: {
    readonly inputPer1M: number;
    readonly outputPer1M: number;
    readonly windowDescription: string;
  };
  readonly longContextThresholdTokens?: number;
  readonly longContextInputPer1M?: number;
  readonly longContextOutputPer1M?: number;
}

export interface PromptCachingPricing {
  readonly supported: boolean;
  readonly mode?: "automatic" | "explicit" | "implicit";
  readonly cacheReadPer1M: number | null;
  readonly cacheWrite5mPer1M: number | null;
  readonly cacheWrite1hPer1M: number | null;
  readonly storagePer1MPerHour: number | null;
  readonly discountPct: number | null;
  readonly minTokens: number | null;
  readonly ttlNote?: string;
  readonly limitations?: string;
  readonly sourceUrl: string;
  readonly dateChecked: string;
}

export interface BatchPricingInfo {
  readonly supported: boolean;
  readonly batchInputPer1M: number | null;
  readonly batchOutputPer1M: number | null;
  readonly discountPct: number | null;
  readonly stacksWithCaching: boolean | null;
  readonly processingWindow?: string;
  readonly eligibilityRequirements?: string;
  readonly limitations?: string;
  readonly sourceUrl: string;
  readonly dateChecked: string;
}

export interface ModelPricingRecord {
  readonly provider: LlmProviderId;
  readonly modelId: string;
  readonly displayName: string;
  readonly modelFamily: string;
  readonly qualityTier: QualityTier;
  readonly availabilityStatus: ModelAvailabilityStatus;
  readonly replacementModelId?: string;
  readonly standardPricing: StandardTokenPricing | null;
  readonly promptCaching: PromptCachingPricing;
  readonly batchPricing: BatchPricingInfo;
  readonly sourceUrl: string;
  readonly dateChecked: string;
  readonly pricingNotes: string;
}

export interface TaskQualityPlacement {
  readonly taskType: TaskType;
  readonly tier: QualityTier;
  readonly confidence: QualityPlacementConfidence;
  readonly supportedRequirements: readonly QualityRequirement[];
  readonly evidenceSummary: string;
  readonly limitations: string;
  readonly sourceUrl: string;
  readonly dateChecked: string;
}

export interface ModelQualityProfile {
  readonly provider: LlmProviderId;
  readonly modelId: string;
  readonly displayName: string;
  readonly availabilityStatus: ModelAvailabilityStatus;
  readonly defaultTier: QualityTier;
  readonly placements: Readonly<Record<TaskType, TaskQualityPlacement>>;
}

export interface HealthCheckResponse {
  readonly status: "ok";
  readonly service: "tokenwise";
  readonly timestamp: string;
}
