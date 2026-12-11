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
  readonly tier: ModelSizeTier;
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

export interface HealthCheckResponse {
  readonly status: "ok";
  readonly service: "tokenwise";
  readonly timestamp: string;
}
