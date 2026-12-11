/**
 * Core domain identifiers and foundational TypeScript contracts for TokenWise.
 * Pure type definitions with zero UI or runtime dependencies.
 */

export type LlmProviderId = "openai" | "anthropic" | "google" | "other";

export type OptimizationStrategyId =
  | "model_downgrade"
  | "prompt_caching"
  | "batch_pricing"
  | "intelligent_routing"
  | "committed_capacity";

export type QualityTier = "frontier" | "balanced" | "efficient";

export interface HealthCheckResponse {
  readonly status: "ok";
  readonly service: "tokenwise";
  readonly timestamp: string;
}
