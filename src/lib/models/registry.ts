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
    description: "GPT frontier, balanced mini/sol, and nano/luna API models.",
    docsUrl: "https://platform.openai.com/docs/models",
    verifiedDate: MODEL_REGISTRY_VERIFIED_DATE,
  },
  {
    id: "anthropic",
    name: "Anthropic",
    hostingType: "first-party",
    description: "Claude Opus, Sonnet, and Haiku API model tiers.",
    docsUrl: "https://platform.claude.com/docs/en/about-claude/models/overview",
    verifiedDate: MODEL_REGISTRY_VERIFIED_DATE,
  },
  {
    id: "google",
    name: "Google Gemini",
    hostingType: "first-party",
    description: "Gemini 4 and Flash-Lite production API models.",
    docsUrl: "https://ai.google.dev/gemini-api/docs/models/gemini",
    verifiedDate: MODEL_REGISTRY_VERIFIED_DATE,
  },
  {
    id: "mistral",
    name: "Mistral",
    hostingType: "first-party",
    description: "Mistral Large, Medium, Small, and Ministral edge-class models.",
    docsUrl: "https://docs.mistral.ai/",
    verifiedDate: MODEL_REGISTRY_VERIFIED_DATE,
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    hostingType: "first-party",
    description: "DeepSeek reasoning, chat, and high-throughput flash models.",
    docsUrl: "https://api-docs.deepseek.com/",
    verifiedDate: MODEL_REGISTRY_VERIFIED_DATE,
  },
  {
    id: "groq",
    name: "Groq (Hosted Open-Weight)",
    hostingType: "hosted-open-weight",
    description:
      "Fast hosted open-weight models including GPT-OSS, Llama, and Qwen.",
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
    tier: "flagship",
    summary: "Flagship model for complex reasoning, coding, and agentic work.",
  },
  {
    id: "gpt-6.2-sol",
    provider: "openai",
    displayName: "GPT-6.2 Sol",
    tier: "mid-tier",
    summary: "Balanced production workhorse for everyday API workloads.",
  },
  {
    id: "gpt-6-luna",
    provider: "openai",
    displayName: "GPT-6 Luna",
    tier: "smallest",
    summary: "High-efficiency model for fast, high-volume tasks.",
  },
  {
    id: "gpt-4.1",
    provider: "openai",
    displayName: "GPT-4.1",
    tier: "flagship",
    summary: "1M-context flagship coding and instruction-following model.",
  },
  {
    id: "gpt-4.1-mini",
    provider: "openai",
    displayName: "GPT-4.1 Mini",
    tier: "mid-tier",
    summary: "Balanced GPT-4.1 tier for high-throughput production endpoints.",
  },
  {
    id: "gpt-4.1-nano",
    provider: "openai",
    displayName: "GPT-4.1 Nano",
    tier: "smallest",
    summary: "Lowest-latency GPT-4.1 variant for classification and extraction.",
  },

  // Anthropic
  {
    id: "claude-opus-5-5",
    provider: "anthropic",
    displayName: "Claude Opus 5.5",
    tier: "flagship",
    summary: "Flagship model for long-running agentic coding and complex analysis.",
  },
  {
    id: "claude-sonnet-5-5",
    provider: "anthropic",
    displayName: "Claude Sonnet 5.5",
    tier: "mid-tier",
    summary: "Balanced speed and intelligence for general production workloads.",
  },
  {
    id: "claude-haiku-5-5",
    provider: "anthropic",
    displayName: "Claude Haiku 5.5",
    tier: "smallest",
    summary: "Fastest, most cost-efficient Claude tier for high-volume requests.",
  },

  // Google Gemini
  {
    id: "gemini-4-carbon",
    provider: "google",
    displayName: "Gemini 4 Carbon",
    tier: "flagship",
    summary: "Flagship Gemini model for deep reasoning, research, and coding.",
  },
  {
    id: "gemini-4-neon",
    provider: "google",
    displayName: "Gemini 4 Neon",
    tier: "flagship",
    summary: "Frontier intelligence tuned for fast end-to-end execution.",
  },
  {
    id: "gemini-4-hydrogen",
    provider: "google",
    displayName: "Gemini 4 Hydrogen",
    tier: "mid-tier",
    summary: "Fast, balanced performance for multimodal and agentic workflows.",
  },
  {
    id: "gemini-3.5-flash-lite",
    provider: "google",
    displayName: "Gemini 3.5 Flash-Lite",
    tier: "smallest",
    summary: "High-throughput, low-cost execution for lightweight tasks.",
  },

  // Mistral
  {
    id: "mistral-large-latest",
    provider: "mistral",
    displayName: "Mistral Large",
    tier: "flagship",
    summary: "Flagship multilingual reasoning, coding, and agentic model.",
  },
  {
    id: "mistral-medium-latest",
    provider: "mistral",
    displayName: "Mistral Medium",
    tier: "mid-tier",
    summary: "Balanced enterprise tier for instruction following and tool use.",
  },
  {
    id: "mistral-small-latest",
    provider: "mistral",
    displayName: "Mistral Small",
    tier: "mid-tier",
    summary: "Efficient low-latency model for structured API workflows.",
  },
  {
    id: "ministral-8b-latest",
    provider: "mistral",
    displayName: "Ministral 8B",
    tier: "smallest",
    summary: "Compact low-latency model for fast classification and extraction.",
  },
  {
    id: "ministral-3b-latest",
    provider: "mistral",
    displayName: "Ministral 3B",
    tier: "smallest",
    summary: "Smallest edge-class Mistral model for ultra-lightweight tasks.",
  },

  // DeepSeek
  {
    id: "deepseek-v4-pro",
    provider: "deepseek",
    displayName: "DeepSeek V4 Pro",
    tier: "flagship",
    summary: "Flagship general and complex reasoning model on DeepSeek API.",
  },
  {
    id: "deepseek-reasoner",
    provider: "deepseek",
    displayName: "DeepSeek Reasoner",
    tier: "flagship",
    summary: "Chain-of-thought reasoning model for math, code, and logic.",
  },
  {
    id: "deepseek-chat",
    provider: "deepseek",
    displayName: "DeepSeek Chat",
    tier: "mid-tier",
    summary: "General conversational, JSON output, and tool-calling model.",
  },
  {
    id: "deepseek-flash",
    provider: "deepseek",
    displayName: "DeepSeek Flash",
    tier: "smallest",
    summary: "Fast, high-context efficiency model supporting non-thinking & thinking modes.",
  },

  // Groq (Hosted Open-Weight)
  {
    id: "openai/gpt-oss-120b",
    provider: "groq",
    displayName: "GPT-OSS 120B (Groq)",
    tier: "flagship",
    summary: "Open-weight 120B flagship reasoning model hosted on Groq.",
  },
  {
    id: "llama-3.3-70b-versatile",
    provider: "groq",
    displayName: "Llama 3.3 70B Versatile (Groq)",
    tier: "flagship",
    summary: "Meta Llama 3.3 70B production model for general workloads.",
  },
  {
    id: "qwen/qwen3.8-27b",
    provider: "groq",
    displayName: "Qwen 3.8 27B (Groq)",
    tier: "mid-tier",
    summary: "Hosted 27B multimodal model with adjustable reasoning effort.",
  },
  {
    id: "openai/gpt-oss-20b",
    provider: "groq",
    displayName: "GPT-OSS 20B (Groq)",
    tier: "mid-tier",
    summary: "Open-weight 20B MoE model for high-speed agentic & tool workflows.",
  },
  {
    id: "llama-3.1-8b-instant",
    provider: "groq",
    displayName: "Llama 3.1 8B Instant (Groq)",
    tier: "smallest",
    summary: "Ultra-fast 8B open-weight model for high-volume classification.",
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

export function getModelsForProvider(
  providerId: LlmProviderId,
): readonly ModelCatalogEntry[] {
  return MODEL_CATALOG.filter((model) => model.provider === providerId);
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
  const models = getModelsForProvider(providerId);
  const midTier = models.find((model) => model.tier === "mid-tier");
  return midTier ?? models[0];
}
