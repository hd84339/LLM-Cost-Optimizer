import type {
  LlmProviderId,
  ModelCatalogEntry,
  ModelSizeTier,
  ProviderMetadata,
  QualityRequirement,
  TaskType,
} from "@/types";

export const MODEL_REGISTRY_VERIFIED_DATE = "2026-12-11";

export const PROVIDERS: readonly ProviderMetadata[] = [
  {
    id: "openai",
    name: "OpenAI",
    hostingType: "first-party",
    description: "GPT-6 frontier, balanced Sol, and high-efficiency Luna API models.",
    docsUrl: "https://platform.openai.com/docs/models",
    verifiedDate: MODEL_REGISTRY_VERIFIED_DATE,
  },
  {
    id: "anthropic",
    name: "Anthropic",
    hostingType: "first-party",
    description: "Claude 5.5 Opus, Sonnet, and Haiku API model tiers.",
    docsUrl: "https://platform.claude.com/docs/en/about-claude/models/overview",
    verifiedDate: MODEL_REGISTRY_VERIFIED_DATE,
  },
  {
    id: "google",
    name: "Google Gemini",
    hostingType: "first-party",
    description: "Gemini 4 Carbon, Neon, Hydrogen, and 3.5 Flash-Lite API models.",
    docsUrl: "https://ai.google.dev/gemini-api/docs/models/gemini",
    verifiedDate: MODEL_REGISTRY_VERIFIED_DATE,
  },
  {
    id: "mistral",
    name: "Mistral",
    hostingType: "first-party",
    description: "Mistral Large, Small, and Ministral 3 API models.",
    docsUrl: "https://docs.mistral.ai/",
    verifiedDate: MODEL_REGISTRY_VERIFIED_DATE,
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    hostingType: "first-party",
    description: "DeepSeek V4 Pro and DeepSeek Flash API models.",
    docsUrl: "https://api-docs.deepseek.com/",
    verifiedDate: MODEL_REGISTRY_VERIFIED_DATE,
  },
  {
    id: "groq",
    name: "Groq (Hosted Open-Weight)",
    hostingType: "hosted-open-weight",
    description:
      "Fast hosted open-weight models including GPT-OSS, Qwen, and Enterprise Llama.",
    docsUrl: "https://console.groq.com/docs/models",
    verifiedDate: MODEL_REGISTRY_VERIFIED_DATE,
  },
] as const;

export const MODEL_CATALOG: readonly ModelCatalogEntry[] = [
  // OpenAI
  {
    id: "gpt-6.2-astra",
    provider: "openai",
    displayName: "GPT-6.2 Astra",
    modelFamily: "GPT-6",
    tier: "flagship",
    availabilityStatus: "available",
    summary: "Flagship model for complex reasoning, coding, and agentic work.",
  },
  {
    id: "gpt-6.2-sol",
    provider: "openai",
    displayName: "GPT-6.2 Sol",
    modelFamily: "GPT-6",
    tier: "mid-tier",
    availabilityStatus: "available",
    summary: "Balanced production workhorse for everyday API workloads.",
  },
  {
    id: "gpt-6-luna",
    provider: "openai",
    displayName: "GPT-6 Luna",
    modelFamily: "GPT-6",
    tier: "smallest",
    availabilityStatus: "available",
    summary: "High-efficiency model for fast, high-volume tasks.",
  },
  {
    id: "gpt-4.1",
    provider: "openai",
    displayName: "GPT-4.1 (Retired)",
    modelFamily: "GPT-4.1",
    tier: "flagship",
    availabilityStatus: "retired",
    replacementModelId: "gpt-6.2-sol",
    summary: "Legacy GPT-4.1 series deprecated/shut down in favor of GPT-6.",
  },
  {
    id: "gpt-4.1-mini",
    provider: "openai",
    displayName: "GPT-4.1 Mini (Retired)",
    modelFamily: "GPT-4.1",
    tier: "mid-tier",
    availabilityStatus: "retired",
    replacementModelId: "gpt-6.2-sol",
    summary: "Legacy GPT-4.1 Mini deprecated/shut down in favor of GPT-6.",
  },
  {
    id: "gpt-4.1-nano",
    provider: "openai",
    displayName: "GPT-4.1 Nano (Retired)",
    modelFamily: "GPT-4.1",
    tier: "smallest",
    availabilityStatus: "retired",
    replacementModelId: "gpt-6-luna",
    summary: "Legacy GPT-4.1 Nano shut down; succeeded by GPT-6 Luna.",
  },

  // Anthropic
  {
    id: "claude-opus-5-5",
    provider: "anthropic",
    displayName: "Claude Opus 5.5",
    modelFamily: "Claude 5.5",
    tier: "flagship",
    availabilityStatus: "available",
    summary: "Flagship model for long-running agentic coding and complex analysis.",
  },
  {
    id: "claude-sonnet-5-5",
    provider: "anthropic",
    displayName: "Claude Sonnet 5.5",
    modelFamily: "Claude 5.5",
    tier: "mid-tier",
    availabilityStatus: "available",
    summary: "Balanced speed and intelligence for general production workloads.",
  },
  {
    id: "claude-haiku-5-5",
    provider: "anthropic",
    displayName: "Claude Haiku 5.5",
    modelFamily: "Claude 5.5",
    tier: "smallest",
    availabilityStatus: "available",
    summary: "Fastest, most cost-efficient Claude tier for high-volume requests.",
  },

  // Google Gemini
  {
    id: "gemini-4-carbon",
    provider: "google",
    displayName: "Gemini 4 Carbon",
    modelFamily: "Gemini 4",
    tier: "flagship",
    availabilityStatus: "available",
    summary: "Flagship Gemini model for deep reasoning, research, and coding.",
  },
  {
    id: "gemini-4-neon",
    provider: "google",
    displayName: "Gemini 4 Neon",
    modelFamily: "Gemini 4",
    tier: "flagship",
    availabilityStatus: "available",
    summary: "Frontier intelligence tuned for fast end-to-end execution.",
  },
  {
    id: "gemini-4-hydrogen",
    provider: "google",
    displayName: "Gemini 4 Hydrogen",
    modelFamily: "Gemini 4",
    tier: "mid-tier",
    availabilityStatus: "available",
    summary: "Fast, balanced performance for multimodal and agentic workflows.",
  },
  {
    id: "gemini-3.5-flash-lite",
    provider: "google",
    displayName: "Gemini 3.5 Flash-Lite",
    modelFamily: "Gemini 3.5",
    tier: "smallest",
    availabilityStatus: "available",
    summary: "High-throughput, low-cost execution for lightweight tasks.",
  },

  // Mistral
  {
    id: "mistral-large-latest",
    provider: "mistral",
    displayName: "Mistral Large",
    modelFamily: "Mistral Large 4",
    tier: "flagship",
    availabilityStatus: "available",
    summary: "Flagship multilingual reasoning, coding, and agentic model.",
  },
  {
    id: "mistral-medium-latest",
    provider: "mistral",
    displayName: "Mistral Medium (Unverified Pricing)",
    modelFamily: "Mistral Medium",
    tier: "mid-tier",
    availabilityStatus: "unverified",
    replacementModelId: "mistral-small-latest",
    summary: "Medium tier omitted from Mistral's current primary pricing table.",
  },
  {
    id: "mistral-small-latest",
    provider: "mistral",
    displayName: "Mistral Small",
    modelFamily: "Mistral Small 4",
    tier: "mid-tier",
    availabilityStatus: "available",
    summary: "Efficient low-latency model for structured API workflows.",
  },
  {
    id: "ministral-8b-latest",
    provider: "mistral",
    displayName: "Ministral 8B",
    modelFamily: "Ministral 3",
    tier: "smallest",
    availabilityStatus: "available",
    summary: "Compact low-latency model for fast classification and extraction.",
  },
  {
    id: "ministral-3b-latest",
    provider: "mistral",
    displayName: "Ministral 3B",
    modelFamily: "Ministral 3",
    tier: "smallest",
    availabilityStatus: "available",
    summary: "Smallest edge-class Mistral model for ultra-lightweight tasks.",
  },

  // DeepSeek
  {
    id: "deepseek-v4-pro",
    provider: "deepseek",
    displayName: "DeepSeek V4 Pro",
    modelFamily: "DeepSeek V4",
    tier: "flagship",
    availabilityStatus: "available",
    summary: "Flagship general and complex reasoning model on DeepSeek API.",
  },
  {
    id: "deepseek-flash",
    provider: "deepseek",
    displayName: "DeepSeek Flash",
    modelFamily: "DeepSeek V4.1",
    tier: "smallest",
    availabilityStatus: "available",
    summary: "Fast, high-context efficiency model supporting non-thinking & thinking modes.",
  },
  {
    id: "deepseek-reasoner",
    provider: "deepseek",
    displayName: "DeepSeek Reasoner (Retired)",
    modelFamily: "DeepSeek R1",
    tier: "flagship",
    availabilityStatus: "retired",
    replacementModelId: "deepseek-v4-pro",
    summary: "Legacy reasoning alias retired and succeeded by DeepSeek V4 Pro.",
  },
  {
    id: "deepseek-chat",
    provider: "deepseek",
    displayName: "DeepSeek Chat (Retired)",
    modelFamily: "DeepSeek V3",
    tier: "mid-tier",
    availabilityStatus: "retired",
    replacementModelId: "deepseek-flash",
    summary: "Legacy chat alias retired and succeeded by DeepSeek Flash.",
  },

  // Groq (Hosted Open-Weight)
  {
    id: "openai/gpt-oss-120b",
    provider: "groq",
    displayName: "GPT-OSS 120B (Groq)",
    modelFamily: "GPT-OSS",
    tier: "flagship",
    availabilityStatus: "available",
    summary: "Open-weight 120B flagship reasoning model hosted on Groq.",
  },
  {
    id: "qwen/qwen3.8-27b",
    provider: "groq",
    displayName: "Qwen 3.8 27B (Groq)",
    modelFamily: "Qwen 3.8",
    tier: "mid-tier",
    availabilityStatus: "available",
    summary: "Hosted 27B multimodal model with adjustable reasoning effort.",
  },
  {
    id: "openai/gpt-oss-20b",
    provider: "groq",
    displayName: "GPT-OSS 20B (Groq)",
    modelFamily: "GPT-OSS",
    tier: "mid-tier",
    availabilityStatus: "available",
    summary: "Open-weight 20B MoE model for high-speed agentic & tool workflows.",
  },
  {
    id: "llama-3.3-70b-versatile",
    provider: "groq",
    displayName: "Llama 3.3 70B Versatile (Enterprise)",
    modelFamily: "Llama 3.3",
    tier: "flagship",
    availabilityStatus: "enterprise_only",
    replacementModelId: "openai/gpt-oss-120b",
    summary: "Meta Llama 3.3 70B requires Enterprise / Contact Sales pricing on Groq.",
  },
  {
    id: "llama-3.1-8b-instant",
    provider: "groq",
    displayName: "Llama 3.1 8B Instant (Enterprise)",
    modelFamily: "Llama 3.1",
    tier: "smallest",
    availabilityStatus: "enterprise_only",
    replacementModelId: "openai/gpt-oss-20b",
    summary: "Meta Llama 3.1 8B requires Enterprise / Contact Sales pricing on Groq.",
  },
] as const;

export const MODEL_SIZE_TIER_LABELS: Record<ModelSizeTier, string> = {
  flagship: "Flagship",
  "mid-tier": "Mid-tier",
  smallest: "Smallest",
};

export const TASK_TYPE_OPTIONS: readonly {
  readonly value: TaskType;
  readonly label: string;
  readonly description: string;
}[] = [
  {
    value: "chat",
    label: "Chat",
    description: "Interactive customer support, assistants, or multi-turn dialogue.",
  },
  {
    value: "classification_extraction",
    label: "Classification / Extraction",
    description: "Tagging, routing, sentiment analysis, or JSON field extraction.",
  },
  {
    value: "summarization",
    label: "Summarisation",
    description: "Condensing transcripts, articles, tickets, or long documents.",
  },
  {
    value: "code_generation",
    label: "Code Generation",
    description: "Code synthesis, refactoring, review, or test generation.",
  },
  {
    value: "rag_qa",
    label: "RAG / Q&A",
    description: "Grounded answers over retrieved knowledge bases or documents.",
  },
  {
    value: "agentic_multistep",
    label: "Agentic / Multi-step",
    description: "Tool-calling loops, planning, and autonomous multi-turn workflows.",
  },
] as const;

export const QUALITY_REQUIREMENT_OPTIONS: readonly {
  readonly value: QualityRequirement;
  readonly label: string;
  readonly description: string;
}[] = [
  {
    value: "must_stay_frontier",
    label: "Must stay frontier",
    description: "Keep top-tier capability; focus savings on caching, batch, or routing.",
  },
  {
    value: "good_enough",
    label: "Good enough is fine",
    description: "Open to balanced mid-tier models when quality stays reliable.",
  },
  {
    value: "cheapest_that_works",
    label: "Cheapest that works",
    description: "Prioritize the lowest-cost model that meets basic task accuracy.",
  },
] as const;

export function getProviderById(
  providerId: LlmProviderId,
): ProviderMetadata | undefined {
  return PROVIDERS.find((provider) => provider.id === providerId);
}

/**
 * Returns all cataloged models for a provider (including retired/enterprise records
 * so existing saved workloads and compatibility lookups remain intact).
 */
export function getModelsForProvider(
  providerId: LlmProviderId,
): readonly ModelCatalogEntry[] {
  return MODEL_CATALOG.filter((model) => model.provider === providerId);
}

/**
 * Returns active, non-retired models suitable for new workload selection.
 */
export function getSelectableModelsForProvider(
  providerId: LlmProviderId,
): readonly ModelCatalogEntry[] {
  return MODEL_CATALOG.filter(
    (model) =>
      model.provider === providerId && model.availabilityStatus !== "retired",
  );
}

export function getModelById(
  providerId: LlmProviderId,
  modelId: string,
): ModelCatalogEntry | undefined {
  return MODEL_CATALOG.find(
    (model) => model.provider === providerId && model.id === modelId,
  );
}

export function isModelValidForProvider(
  providerId: LlmProviderId,
  modelId: string,
): boolean {
  return getModelById(providerId, modelId) !== undefined;
}

export function getDefaultModelForProvider(
  providerId: LlmProviderId,
): ModelCatalogEntry {
  const active = MODEL_CATALOG.filter(
    (model) =>
      model.provider === providerId && model.availabilityStatus === "available",
  );
  const midTier = active.find((model) => model.tier === "mid-tier");
  return midTier ?? active[0] ?? getModelsForProvider(providerId)[0];
}
