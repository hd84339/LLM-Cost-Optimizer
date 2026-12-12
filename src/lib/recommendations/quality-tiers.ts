import type {
  LlmProviderId,
  ModelQualityProfile,
  QualityPlacementConfidence,
  QualityRequirement,
  QualityTier,
  TaskQualityPlacement,
  TaskType,
} from "@/types";

export const QUALITY_TIERS_VERIFIED_DATE = "2026-12-11";

const OPENAI_MODELS_URL = "https://platform.openai.com/docs/models";
const ANTHROPIC_MODELS_URL =
  "https://platform.claude.com/docs/en/about-claude/models/overview";
const GOOGLE_MODELS_URL = "https://ai.google.dev/gemini-api/docs/models/gemini";
const MISTRAL_DOCS_URL = "https://docs.mistral.ai/";
const DEEPSEEK_DOCS_URL = "https://api-docs.deepseek.com/";
const GROQ_MODELS_URL = "https://console.groq.com/docs/models";
const ARTIFICIAL_ANALYSIS_URL = "https://artificialanalysis.ai/";

function makeUniformTaskMap(params: {
  readonly placements: Readonly<
    Record<
      TaskType,
      {
        readonly tier: QualityTier;
        readonly confidence: QualityPlacementConfidence;
        readonly evidenceSummary: string;
        readonly limitations: string;
      }
    >
  >;
  readonly sourceUrl: string;
}): Readonly<Record<TaskType, TaskQualityPlacement>> {
  const requirementsForTier = (tier: QualityTier): readonly QualityRequirement[] => {
    if (tier === "frontier") {
      return ["must_stay_frontier", "good_enough", "cheapest_that_works"];
    }
    if (tier === "balanced") {
      return ["good_enough", "cheapest_that_works"];
    }
    return ["cheapest_that_works"];
  };

  const entries = (Object.keys(params.placements) as TaskType[]).map(
    (taskType) => {
      const spec = params.placements[taskType];
      const placement: TaskQualityPlacement = {
        taskType,
        tier: spec.tier,
        confidence: spec.confidence,
        supportedRequirements: requirementsForTier(spec.tier),
        evidenceSummary: spec.evidenceSummary,
        limitations: spec.limitations,
        sourceUrl: params.sourceUrl,
        dateChecked: QUALITY_TIERS_VERIFIED_DATE,
      };
      return [taskType, placement] as const;
    },
  );

  return Object.fromEntries(entries) as Readonly<
    Record<TaskType, TaskQualityPlacement>
  >;
}

/**
 * Task-specific model quality classifications grounded in provider documentation
 * and public benchmark/leaderboard coverage (Artificial Analysis, SWE-bench, GPQA).
 * Missing per-task benchmark parity is explicitly marked `provisional`.
 */
export const MODEL_QUALITY_PROFILES: readonly ModelQualityProfile[] = [
  // OpenAI
  {
    provider: "openai",
    modelId: "gpt-6.2-astra",
    displayName: "GPT-6.2 Astra",
    availabilityStatus: "available",
    defaultTier: "frontier",
    placements: makeUniformTaskMap({
      sourceUrl: OPENAI_MODELS_URL,
      placements: {
        chat: {
          tier: "frontier",
          confidence: "benchmark_backed",
          evidenceSummary:
            "Positioned by OpenAI and Artificial Analysis intelligence indices as flagship frontier model.",
          limitations: "Over-provisioned for simple FAQ or templated support chat.",
        },
        classification_extraction: {
          tier: "frontier",
          confidence: "documented",
          evidenceSummary: "Exceeds accuracy needs for structured JSON and classification.",
          limitations: "Frontier cost is rarely justified unless schema ambiguity is extreme.",
        },
        summarization: {
          tier: "frontier",
          confidence: "documented",
          evidenceSummary: "Handles complex multi-document synthesis at 1M+ context.",
          limitations: "High output token price makes routine summarization expensive.",
        },
        code_generation: {
          tier: "frontier",
          confidence: "benchmark_backed",
          evidenceSummary:
            "OpenAI's primary flagship model for complex coding and SWE-bench-class repository tasks.",
          limitations: "Latency and $40/1M output cost require selective routing.",
        },
        rag_qa: {
          tier: "frontier",
          confidence: "documented",
          evidenceSummary: "Strong long-context grounding and multi-hop citation fidelity.",
          limitations: "Simple single-chunk RAG does not require Astra-level reasoning.",
        },
        agentic_multistep: {
          tier: "frontier",
          confidence: "benchmark_backed",
          evidenceSummary:
            "Designed for autonomous multi-step planning, tool execution, and GPQA-class reasoning.",
          limitations: "High multi-turn token accumulation requires caching or sub-agent routing.",
        },
      },
    }),
  },
  {
    provider: "openai",
    modelId: "gpt-6.2-sol",
    displayName: "GPT-6.2 Sol",
    availabilityStatus: "available",
    defaultTier: "balanced",
    placements: makeUniformTaskMap({
      sourceUrl: OPENAI_MODELS_URL,
      placements: {
        chat: {
          tier: "balanced",
          confidence: "documented",
          evidenceSummary: "OpenAI's balanced workhorse built for production conversational traffic.",
          limitations: "Not classified as frontier for adversarial/expert edge cases.",
        },
        classification_extraction: {
          tier: "frontier",
          confidence: "provisional",
          evidenceSummary:
            "Provisional frontier adequacy for structured extraction based on GPT-6.2 Sol instruction-following docs.",
          limitations: "No task-specific public extraction benchmark cited; verify on internal evals.",
        },
        summarization: {
          tier: "balanced",
          confidence: "documented",
          evidenceSummary: "Strong quality-to-cost balance for long-context summarization.",
          limitations: "Very dense legal/scientific synthesis may benefit from Astra.",
        },
        code_generation: {
          tier: "balanced",
          confidence: "documented",
          evidenceSummary: "Reliable mid-tier code synthesis and refactoring.",
          limitations: "Multi-file architectural debugging favors frontier GPT-6.2 Astra.",
        },
        rag_qa: {
          tier: "balanced",
          confidence: "documented",
          evidenceSummary: "Solid grounded Q&A accuracy at 4x lower cost than Astra.",
          limitations: "Complex cross-document reasoning remains balanced tier.",
        },
        agentic_multistep: {
          tier: "balanced",
          confidence: "provisional",
          evidenceSummary:
            "Suitable for bounded tool-calling workflows per OpenAI docs.",
          limitations: "Long-horizon autonomous planning should stay on frontier.",
        },
      },
    }),
  },
  {
    provider: "openai",
    modelId: "gpt-6-luna",
    displayName: "GPT-6 Luna",
    availabilityStatus: "available",
    defaultTier: "efficient",
    placements: makeUniformTaskMap({
      sourceUrl: OPENAI_MODELS_URL,
      placements: {
        chat: {
          tier: "efficient",
          confidence: "documented",
          evidenceSummary: "Designed for fast, high-volume conversational routing and triage.",
          limitations: "Lower nuance on complex open-ended user queries.",
        },
        classification_extraction: {
          tier: "balanced",
          confidence: "provisional",
          evidenceSummary:
            "Provisional balanced placement for high-volume tagging and structured field extraction.",
          limitations: "Nested multi-rule schemas should be tested against Sol.",
        },
        summarization: {
          tier: "efficient",
          confidence: "documented",
          evidenceSummary: "Cost-effective for short-to-medium ticket and thread summaries.",
          limitations: "May miss subtle cross-section nuance in very long documents.",
        },
        code_generation: {
          tier: "efficient",
          confidence: "documented",
          evidenceSummary: "Limited to boilerplate snippets and simple autocompletion.",
          limitations: "Not recommended for complex multi-file code generation.",
        },
        rag_qa: {
          tier: "efficient",
          confidence: "provisional",
          evidenceSummary: "Workable for concise single-document Q&A.",
          limitations: "Higher hallucination risk on ambiguous multi-chunk retrieval.",
        },
        agentic_multistep: {
          tier: "efficient",
          confidence: "documented",
          evidenceSummary: "Best limited to single-step sub-agent tool calls.",
          limitations: "Unsuitable for complex multi-step planning.",
        },
      },
    }),
  },

  // Anthropic
  {
    provider: "anthropic",
    modelId: "claude-opus-5-5",
    displayName: "Claude Opus 5.5",
    availabilityStatus: "available",
    defaultTier: "frontier",
    placements: makeUniformTaskMap({
      sourceUrl: ANTHROPIC_MODELS_URL,
      placements: {
        chat: {
          tier: "frontier",
          confidence: "documented",
          evidenceSummary: "Anthropic's flagship tier for deep conversational analysis.",
          limitations: "Costly for routine high-volume chat.",
        },
        classification_extraction: {
          tier: "frontier",
          confidence: "documented",
          evidenceSummary: "Top instruction adherence for complex taxonomy extraction.",
          limitations: "Over-provisioned for simple classification.",
        },
        summarization: {
          tier: "frontier",
          confidence: "documented",
          evidenceSummary: "High fidelity across 1M-token document synthesis.",
          limitations: "Sonnet 5.5 offers lower cost for standard summaries.",
        },
        code_generation: {
          tier: "frontier",
          confidence: "benchmark_backed",
          evidenceSummary:
            "Flagship agentic coding tier documented by Anthropic and Artificial Analysis.",
          limitations: "5x output price multiplier encourages caching and selective routing.",
        },
        rag_qa: {
          tier: "frontier",
          confidence: "documented",
          evidenceSummary: "Strong grounded citation accuracy in long contexts.",
          limitations: "Standard Q&A typically succeeds on Sonnet 5.5.",
        },
        agentic_multistep: {
          tier: "frontier",
          confidence: "benchmark_backed",
          evidenceSummary:
            "Explicitly positioned by Anthropic for long-running agentic coding and knowledge work.",
          limitations: "Requires prompt caching in multi-turn tool loops.",
        },
      },
    }),
  },
  {
    provider: "anthropic",
    modelId: "claude-sonnet-5-5",
    displayName: "Claude Sonnet 5.5",
    availabilityStatus: "available",
    defaultTier: "balanced",
    placements: makeUniformTaskMap({
      sourceUrl: ANTHROPIC_MODELS_URL,
      placements: {
        chat: {
          tier: "balanced",
          confidence: "documented",
          evidenceSummary: "Anthropic's recommended balance of speed and intelligence.",
          limitations: "Haiku 5.5 is sufficient for scripted triage.",
        },
        classification_extraction: {
          tier: "frontier",
          confidence: "provisional",
          evidenceSummary: "Provisional frontier-equivalent reliability on structured JSON extraction.",
          limitations: "No standalone extraction leaderboard score cited here.",
        },
        summarization: {
          tier: "balanced",
          confidence: "documented",
          evidenceSummary: "Strong prose synthesis across long inputs at half Opus cost.",
          limitations: "Dense multi-document legal synthesis may favor Opus.",
        },
        code_generation: {
          tier: "balanced",
          confidence: "documented",
          evidenceSummary: "Strong day-to-day coding assistant and PR review model.",
          limitations: "Autonomous multi-hour debugging favors Opus 5.5.",
        },
        rag_qa: {
          tier: "balanced",
          confidence: "documented",
          evidenceSummary: "High grounded accuracy with 1M context and prompt caching.",
          limitations: "Complex multi-hop synthesis remains balanced tier.",
        },
        agentic_multistep: {
          tier: "balanced",
          confidence: "documented",
          evidenceSummary: "Capable tool-use execution for bounded agent loops.",
          limitations: "Long-horizon planning should remain on Opus 5.5.",
        },
      },
    }),
  },
  {
    provider: "anthropic",
    modelId: "claude-haiku-5-5",
    displayName: "Claude Haiku 5.5",
    availabilityStatus: "available",
    defaultTier: "efficient",
    placements: makeUniformTaskMap({
      sourceUrl: ANTHROPIC_MODELS_URL,
      placements: {
        chat: {
          tier: "efficient",
          confidence: "documented",
          evidenceSummary: "Fastest Claude tier for high-volume, latency-sensitive chat.",
          limitations: "Prompts > 100K tokens jump 5x in price.",
        },
        classification_extraction: {
          tier: "balanced",
          confidence: "provisional",
          evidenceSummary: "Provisional balanced adequacy for high-volume classification and tagging.",
          limitations: "Complex nested schemas should be verified against Sonnet 5.5.",
        },
        summarization: {
          tier: "efficient",
          confidence: "documented",
          evidenceSummary: "Efficient summarization for tickets, emails, and short docs.",
          limitations: "Long-context nuance is weaker than Sonnet/Opus.",
        },
        code_generation: {
          tier: "efficient",
          confidence: "documented",
          evidenceSummary: "Suitable only for simple helpers and small edits.",
          limitations: "Not suited for complex repository-level coding.",
        },
        rag_qa: {
          tier: "efficient",
          confidence: "provisional",
          evidenceSummary: "Adequate for concise FAQ retrieval.",
          limitations: "Watch > 100K token surcharge when stuffing large context.",
        },
        agentic_multistep: {
          tier: "efficient",
          confidence: "documented",
          evidenceSummary: "Best restricted to fast leaf-node tool calls.",
          limitations: "Unsuitable for multi-step reasoning loops.",
        },
      },
    }),
  },

  // Google Gemini
  {
    provider: "google",
    modelId: "gemini-4-carbon",
    displayName: "Gemini 4 Carbon",
    availabilityStatus: "available",
    defaultTier: "frontier",
    placements: makeUniformTaskMap({
      sourceUrl: GOOGLE_MODELS_URL,
      placements: {
        chat: {
          tier: "frontier",
          confidence: "documented",
          evidenceSummary: "Google's top-tier reasoning model for complex dialogue.",
          limitations: "Thinking tokens bill at $20/1M output.",
        },
        classification_extraction: {
          tier: "frontier",
          confidence: "documented",
          evidenceSummary: "Maximum capability for complex multimodal or schema extraction.",
          limitations: "Rarely cost-optimal for simple classification.",
        },
        summarization: {
          tier: "frontier",
          confidence: "documented",
          evidenceSummary: "Deep research and cross-document synthesis tier.",
          limitations: "Hydrogen is substantially cheaper for routine summaries.",
        },
        code_generation: {
          tier: "frontier",
          confidence: "benchmark_backed",
          evidenceSummary: "Documented flagship tier for deep reasoning and coding.",
          limitations: "Thinking-token overhead can inflate output spend.",
        },
        rag_qa: {
          tier: "frontier",
          confidence: "documented",
          evidenceSummary: "Strong multimodal and research-grade retrieval grounding.",
          limitations: "Implicit caching only (no explicit cachedContents).",
        },
        agentic_multistep: {
          tier: "frontier",
          confidence: "benchmark_backed",
          evidenceSummary: "Top Gemini 4 capability for deep multi-step research and execution.",
          limitations: "Paid tier only.",
        },
      },
    }),
  },
  {
    provider: "google",
    modelId: "gemini-4-neon",
    displayName: "Gemini 4 Neon",
    availabilityStatus: "available",
    defaultTier: "frontier",
    placements: makeUniformTaskMap({
      sourceUrl: GOOGLE_MODELS_URL,
      placements: {
        chat: {
          tier: "frontier",
          confidence: "documented",
          evidenceSummary: "Frontier intelligence tuned for fast interactive execution.",
          limitations: "Paid tier only.",
        },
        classification_extraction: {
          tier: "frontier",
          confidence: "documented",
          evidenceSummary: "High-precision extraction when frontier capability is required.",
          limitations: "Expensive for high-volume classification.",
        },
        summarization: {
          tier: "frontier",
          confidence: "documented",
          evidenceSummary: "Frontier synthesis with lower latency than Carbon.",
          limitations: "Reasoning tokens count toward output billing.",
        },
        code_generation: {
          tier: "frontier",
          confidence: "provisional",
          evidenceSummary: "Frontier-class end-to-end execution per Gemini model docs.",
          limitations: "Carbon remains preferred for deepest coding/research.",
        },
        rag_qa: {
          tier: "frontier",
          confidence: "documented",
          evidenceSummary: "Strong frontier RAG accuracy with implicit caching.",
          limitations: "Explicit caching unsupported on Gemini 4.",
        },
        agentic_multistep: {
          tier: "frontier",
          confidence: "documented",
          evidenceSummary: "Built for fast end-to-end agentic execution.",
          limitations: "Monitor thinking token volume.",
        },
      },
    }),
  },
  {
    provider: "google",
    modelId: "gemini-4-hydrogen",
    displayName: "Gemini 4 Hydrogen",
    availabilityStatus: "available",
    defaultTier: "balanced",
    placements: makeUniformTaskMap({
      sourceUrl: GOOGLE_MODELS_URL,
      placements: {
        chat: {
          tier: "balanced",
          confidence: "documented",
          evidenceSummary: "Fast, balanced Gemini 4 tier for production chat.",
          limitations: "Implicit caching requires >= 4,096 token prefixes.",
        },
        classification_extraction: {
          tier: "balanced",
          confidence: "documented",
          evidenceSummary: "Reliable structured output and multimodal extraction.",
          limitations: "Flash-Lite is cheaper for trivial classification.",
        },
        summarization: {
          tier: "balanced",
          confidence: "documented",
          evidenceSummary: "Balanced cost/quality for document and media summarization.",
          limitations: "Thinking tokens bill at output rate.",
        },
        code_generation: {
          tier: "balanced",
          confidence: "provisional",
          evidenceSummary: "Solid mid-tier code synthesis and review.",
          limitations: "Complex architectural tasks should remain on Carbon/Neon.",
        },
        rag_qa: {
          tier: "balanced",
          confidence: "documented",
          evidenceSummary: "Well suited for multimodal RAG workflows.",
          limitations: "Only implicit caching available.",
        },
        agentic_multistep: {
          tier: "balanced",
          confidence: "documented",
          evidenceSummary: "Explicitly documented by Google for balanced agentic workflows.",
          limitations: "Deep multi-step planning may need Carbon.",
        },
      },
    }),
  },
  {
    provider: "google",
    modelId: "gemini-3.5-flash-lite",
    displayName: "Gemini 3.5 Flash-Lite",
    availabilityStatus: "available",
    defaultTier: "efficient",
    placements: makeUniformTaskMap({
      sourceUrl: GOOGLE_MODELS_URL,
      placements: {
        chat: {
          tier: "efficient",
          confidence: "documented",
          evidenceSummary: "High-throughput, low-cost execution model.",
          limitations: "Limited depth for complex conversational reasoning.",
        },
        classification_extraction: {
          tier: "balanced",
          confidence: "provisional",
          evidenceSummary: "Provisional balanced adequacy for high-frequency lightweight extraction.",
          limitations: "No task-specific benchmark score verified.",
        },
        summarization: {
          tier: "efficient",
          confidence: "documented",
          evidenceSummary: "Low-cost summary generation for short/medium inputs.",
          limitations: "Supports explicit caching with $1.00/1M/hr storage fee.",
        },
        code_generation: {
          tier: "efficient",
          confidence: "documented",
          evidenceSummary: "Only for simple template/snippet generation.",
          limitations: "Not suited for complex engineering tasks.",
        },
        rag_qa: {
          tier: "efficient",
          confidence: "provisional",
          evidenceSummary: "Budget Q&A over clean single-passage context.",
          limitations: "Complex synthesis should use Hydrogen or higher.",
        },
        agentic_multistep: {
          tier: "efficient",
          confidence: "documented",
          evidenceSummary: "Restricted to simple single-turn sub-tasks.",
          limitations: "Unsuitable for multi-step autonomous planning.",
        },
      },
    }),
  },

  // Mistral
  {
    provider: "mistral",
    modelId: "mistral-large-latest",
    displayName: "Mistral Large",
    availabilityStatus: "available",
    defaultTier: "frontier",
    placements: makeUniformTaskMap({
      sourceUrl: MISTRAL_DOCS_URL,
      placements: {
        chat: {
          tier: "frontier",
          confidence: "documented",
          evidenceSummary: "Mistral's flagship multilingual frontier model across 160+ languages.",
          limitations: "Mid-tier models can handle simple English chat.",
        },
        classification_extraction: {
          tier: "frontier",
          confidence: "documented",
          evidenceSummary: "Strong multilingual classification and complex JSON extraction.",
          limitations: "Mistral Small 4 is cheaper for straightforward schemas.",
        },
        summarization: {
          tier: "frontier",
          confidence: "documented",
          evidenceSummary: "1M-context multimodal synthesis across long documents.",
          limitations: "Regional EU endpoints add +10% cost.",
        },
        code_generation: {
          tier: "frontier",
          confidence: "documented",
          evidenceSummary: "Flagship multi-step coding and cybersecurity capabilities.",
          limitations: "Provisional parity vs. GPT-6.2 Astra / Claude Opus 5.5 without unified SWE-bench score.",
        },
        rag_qa: {
          tier: "frontier",
          confidence: "documented",
          evidenceSummary: "Supports automatic prompt caching (64-token blocks) for long RAG contexts.",
          limitations: "Verify strict citation behavior in domain evals.",
        },
        agentic_multistep: {
          tier: "frontier",
          confidence: "documented",
          evidenceSummary: "Mistral's primary model for complex agentic tool orchestration.",
          limitations: "Monitor regional endpoint surcharges.",
        },
      },
    }),
  },
  {
    provider: "mistral",
    modelId: "mistral-small-latest",
    displayName: "Mistral Small",
    availabilityStatus: "available",
    defaultTier: "balanced",
    placements: makeUniformTaskMap({
      sourceUrl: MISTRAL_DOCS_URL,
      placements: {
        chat: {
          tier: "balanced",
          confidence: "documented",
          evidenceSummary: "High-throughput instruction-following model for production chat.",
          limitations: "No prompt caching pricing published on official table.",
        },
        classification_extraction: {
          tier: "balanced",
          confidence: "documented",
          evidenceSummary: "Hybrid instruction + lightweight reasoning ideal for structured API extraction.",
          limitations: "Complex ambiguous taxonomies may favor Mistral Large.",
        },
        summarization: {
          tier: "balanced",
          confidence: "documented",
          evidenceSummary: "Cost-effective balanced summarization with Batch API support.",
          limitations: "No prompt caching discount verified.",
        },
        code_generation: {
          tier: "balanced",
          confidence: "documented",
          evidenceSummary: "Documented lightweight coding support.",
          limitations: "Complex architecture tasks should use frontier tier.",
        },
        rag_qa: {
          tier: "balanced",
          confidence: "provisional",
          evidenceSummary: "Good balanced RAG candidate when batch/latency fits.",
          limitations: "Lack of verified prompt caching reduces savings on repeated RAG contexts.",
        },
        agentic_multistep: {
          tier: "efficient",
          confidence: "provisional",
          evidenceSummary: "Best kept to simple bounded tool calls.",
          limitations: "Complex planning should use Mistral Large.",
        },
      },
    }),
  },
  {
    provider: "mistral",
    modelId: "ministral-8b-latest",
    displayName: "Ministral 8B",
    availabilityStatus: "available",
    defaultTier: "efficient",
    placements: makeUniformTaskMap({
      sourceUrl: MISTRAL_DOCS_URL,
      placements: {
        chat: {
          tier: "efficient",
          confidence: "documented",
          evidenceSummary: "Compact 8B edge-class model for fast constrained dialogue.",
          limitations: "Limited general reasoning depth.",
        },
        classification_extraction: {
          tier: "efficient",
          confidence: "documented",
          evidenceSummary: "Strong fit for low-latency classification and simple extraction.",
          limitations: "No verified prompt caching discount.",
        },
        summarization: {
          tier: "efficient",
          confidence: "provisional",
          evidenceSummary: "Sufficient for short text condensation.",
          limitations: "Not suited for long multi-document summaries.",
        },
        code_generation: {
          tier: "efficient",
          confidence: "documented",
          evidenceSummary: "Minimal coding capability due to 8B parameter budget.",
          limitations: "Avoid for production code generation.",
        },
        rag_qa: {
          tier: "efficient",
          confidence: "provisional",
          evidenceSummary: "Basic lookup over short retrieved snippets.",
          limitations: "Avoid for multi-hop RAG.",
        },
        agentic_multistep: {
          tier: "efficient",
          confidence: "documented",
          evidenceSummary: "Not suited for multi-step autonomous agents.",
          limitations: "Use Mistral Large or GPT-6.2/Claude 5.5 frontier tiers.",
        },
      },
    }),
  },
  {
    provider: "mistral",
    modelId: "ministral-3b-latest",
    displayName: "Ministral 3B",
    availabilityStatus: "available",
    defaultTier: "efficient",
    placements: makeUniformTaskMap({
      sourceUrl: MISTRAL_DOCS_URL,
      placements: {
        chat: {
          tier: "efficient",
          confidence: "documented",
          evidenceSummary: "Ultra-compact 3B model for basic routing or scripted replies.",
          limitations: "Very narrow general knowledge.",
        },
        classification_extraction: {
          tier: "efficient",
          confidence: "documented",
          evidenceSummary: "Cheapest Mistral tier for simple binary/multi-class classification.",
          limitations: "Fails on complex nested extraction.",
        },
        summarization: {
          tier: "efficient",
          confidence: "provisional",
          evidenceSummary: "Only for single-paragraph condensation.",
          limitations: "High risk of omitting detail on longer passages.",
        },
        code_generation: {
          tier: "efficient",
          confidence: "documented",
          evidenceSummary: "Not suitable for code generation.",
          limitations: "3B capacity is too small for reliable code synthesis.",
        },
        rag_qa: {
          tier: "efficient",
          confidence: "provisional",
          evidenceSummary: "Minimal keyword-grounded lookup only.",
          limitations: "Not recommended for open-ended RAG.",
        },
        agentic_multistep: {
          tier: "efficient",
          confidence: "documented",
          evidenceSummary: "Unsuitable for multi-step agentic workflows.",
          limitations: "Use higher tier models.",
        },
      },
    }),
  },

  // DeepSeek
  {
    provider: "deepseek",
    modelId: "deepseek-v4-pro",
    displayName: "DeepSeek V4 Pro",
    availabilityStatus: "available",
    defaultTier: "frontier",
    placements: makeUniformTaskMap({
      sourceUrl: DEEPSEEK_DOCS_URL,
      placements: {
        chat: {
          tier: "frontier",
          confidence: "documented",
          evidenceSummary: "DeepSeek's flagship production model for complex dialogue.",
          limitations: "Peak vs. Off-Peak UTC schedule doubles rates during peak hours.",
        },
        classification_extraction: {
          tier: "frontier",
          confidence: "documented",
          evidenceSummary: "High-accuracy structured output and complex classification.",
          limitations: "DeepSeek Flash is far cheaper for simple extraction.",
        },
        summarization: {
          tier: "frontier",
          confidence: "documented",
          evidenceSummary: "Strong analytical summarization.",
          limitations: "No dedicated Batch API; use Off-Peak scheduling.",
        },
        code_generation: {
          tier: "frontier",
          confidence: "benchmark_backed",
          evidenceSummary:
            "Competitive frontier reasoning and SWE-bench-class coding performance.",
          limitations: "Verify data residency/compliance policies before adopting.",
        },
        rag_qa: {
          tier: "frontier",
          confidence: "documented",
          evidenceSummary: "Automatic context caching makes repeated RAG prompts very low cost.",
          limitations: "Ensure regional compliance fits organization policy.",
        },
        agentic_multistep: {
          tier: "frontier",
          confidence: "documented",
          evidenceSummary: "Flagship reasoning and tool-use capability on DeepSeek V4.",
          limitations: "Peak hour latency/cost sensitivity.",
        },
      },
    }),
  },
  {
    provider: "deepseek",
    modelId: "deepseek-flash",
    displayName: "DeepSeek Flash",
    availabilityStatus: "available",
    defaultTier: "efficient",
    placements: makeUniformTaskMap({
      sourceUrl: DEEPSEEK_DOCS_URL,
      placements: {
        chat: {
          tier: "balanced",
          confidence: "provisional",
          evidenceSummary: "Supports both non-thinking and thinking modes for versatile chat.",
          limitations: "Provisional balanced placement pending public leaderboard parity.",
        },
        classification_extraction: {
          tier: "balanced",
          confidence: "provisional",
          evidenceSummary: "High-context efficiency with automatic caching for structured extraction.",
          limitations: "Complex rules may require DeepSeek V4 Pro.",
        },
        summarization: {
          tier: "efficient",
          confidence: "documented",
          evidenceSummary: "Fast high-context summarization at low token cost.",
          limitations: "Deep synthesis favors V4 Pro.",
        },
        code_generation: {
          tier: "efficient",
          confidence: "provisional",
          evidenceSummary: "Lightweight coding and helper generation.",
          limitations: "Complex codebases favor DeepSeek V4 Pro.",
        },
        rag_qa: {
          tier: "balanced",
          confidence: "provisional",
          evidenceSummary: "Strong cost/performance with automatic context caching.",
          limitations: "Complex multi-hop queries remain balanced/provisional.",
        },
        agentic_multistep: {
          tier: "efficient",
          confidence: "provisional",
          evidenceSummary: "Can execute thinking mode for simple tool calls.",
          limitations: "Long-horizon agents should use frontier models.",
        },
      },
    }),
  },

  // Groq (Hosted Open-Weight)
  {
    provider: "groq",
    modelId: "openai/gpt-oss-120b",
    displayName: "GPT-OSS 120B (Groq)",
    availabilityStatus: "available",
    defaultTier: "frontier",
    placements: makeUniformTaskMap({
      sourceUrl: GROQ_MODELS_URL,
      placements: {
        chat: {
          tier: "balanced",
          confidence: "provisional",
          evidenceSummary:
            "Open-weight 120B flagship on Groq (~500 tps); provisional balanced vs. closed frontier.",
          limitations: "Open-weight reasoning parity varies by domain.",
        },
        classification_extraction: {
          tier: "frontier",
          confidence: "provisional",
          evidenceSummary: "High accuracy and fast inference for structured extraction.",
          limitations: "GPT-OSS 20B is half the price for simpler labels.",
        },
        summarization: {
          tier: "balanced",
          confidence: "documented",
          evidenceSummary: "131K context window with 50% prompt caching or 50% batch.",
          limitations: "Caching and Batch do not stack on Groq.",
        },
        code_generation: {
          tier: "balanced",
          confidence: "provisional",
          evidenceSummary: "Supports reasoning and code execution per Groq model docs.",
          limitations: "Closed frontier models lead on complex multi-file SWE-bench.",
        },
        rag_qa: {
          tier: "balanced",
          confidence: "documented",
          evidenceSummary: "Fast 131K-context RAG with automatic prompt caching.",
          limitations: "Verify citation precision on proprietary corpora.",
        },
        agentic_multistep: {
          tier: "balanced",
          confidence: "provisional",
          evidenceSummary: "Fast tool-use execution (~500 tps) for agentic steps.",
          limitations: "Must stay frontier workloads should not downgrade to open-weight without evals.",
        },
      },
    }),
  },
  {
    provider: "groq",
    modelId: "qwen/qwen3.8-27b",
    displayName: "Qwen 3.8 27B (Groq)",
    availabilityStatus: "available",
    defaultTier: "balanced",
    placements: makeUniformTaskMap({
      sourceUrl: GROQ_MODELS_URL,
      placements: {
        chat: {
          tier: "balanced",
          confidence: "documented",
          evidenceSummary: "27B multimodal model with configurable reasoning effort.",
          limitations: "Higher Groq price ($0.80/$4.00) than GPT-OSS 120B; no prompt caching on Groq.",
        },
        classification_extraction: {
          tier: "balanced",
          confidence: "documented",
          evidenceSummary: "Supports JSON mode and tool use.",
          limitations: "Prompt caching unavailable for Qwen on Groq.",
        },
        summarization: {
          tier: "balanced",
          confidence: "documented",
          evidenceSummary: "131K context multimodal summarization.",
          limitations: "16,384 max completion tokens.",
        },
        code_generation: {
          tier: "balanced",
          confidence: "provisional",
          evidenceSummary: "Adjustable reasoning effort supports mid-tier coding.",
          limitations: "Complex coding favors frontier tiers.",
        },
        rag_qa: {
          tier: "balanced",
          confidence: "documented",
          evidenceSummary: "Multimodal text+image grounding.",
          limitations: "No prompt caching discount on Groq for Qwen.",
        },
        agentic_multistep: {
          tier: "balanced",
          confidence: "documented",
          evidenceSummary: "Supports tool use and thinking/non-thinking modes.",
          limitations: "Limited to balanced-tier complexity.",
        },
      },
    }),
  },
  {
    provider: "groq",
    modelId: "openai/gpt-oss-20b",
    displayName: "GPT-OSS 20B (Groq)",
    availabilityStatus: "available",
    defaultTier: "efficient",
    placements: makeUniformTaskMap({
      sourceUrl: GROQ_MODELS_URL,
      placements: {
        chat: {
          tier: "efficient",
          confidence: "documented",
          evidenceSummary: "High-speed (~1,000 tps) 20B MoE model for lightweight chat.",
          limitations: "Less depth than 120B or closed mid-tier models.",
        },
        classification_extraction: {
          tier: "balanced",
          confidence: "provisional",
          evidenceSummary: "Strong speed/cost ratio for classification and routing.",
          limitations: "Provisional placement; validate complex schemas.",
        },
        summarization: {
          tier: "efficient",
          confidence: "documented",
          evidenceSummary: "Fast summarization with 50% prompt caching or batch discount.",
          limitations: "Batch and caching do not stack.",
        },
        code_generation: {
          tier: "efficient",
          confidence: "documented",
          evidenceSummary: "Limited to simple scripts and tool schemas.",
          limitations: "Unsuitable for complex code generation.",
        },
        rag_qa: {
          tier: "efficient",
          confidence: "provisional",
          evidenceSummary: "Fast 131K-context lookup.",
          limitations: "Use 120B or closed balanced models for harder synthesis.",
        },
        agentic_multistep: {
          tier: "efficient",
          confidence: "documented",
          evidenceSummary: "Groq documents 20B MoE for fast tool-use leaf agents.",
          limitations: "Not suitable as primary planner for complex agentic loops.",
        },
      },
    }),
  },
] as const;

export const QUALITY_TIER_METHODOLOGY_SOURCE = ARTIFICIAL_ANALYSIS_URL;

export function getModelQualityProfile(
  provider: LlmProviderId,
  modelId: string,
): ModelQualityProfile | undefined {
  return MODEL_QUALITY_PROFILES.find(
    (profile) => profile.provider === provider && profile.modelId === modelId,
  );
}

export function getTaskPlacement(
  provider: LlmProviderId,
  modelId: string,
  taskType: TaskType,
): TaskQualityPlacement | undefined {
  const profile = getModelQualityProfile(provider, modelId);
  return profile?.placements[taskType];
}

export function isModelEligibleForRequirement(
  provider: LlmProviderId,
  modelId: string,
  taskType: TaskType,
  requirement: QualityRequirement,
): boolean {
  const placement = getTaskPlacement(provider, modelId, taskType);
  if (!placement) {
    return false;
  }
  return placement.supportedRequirements.includes(requirement);
}
