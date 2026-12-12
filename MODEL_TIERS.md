# Model Quality Tiers & Task Classifications — TokenWise

> **Snapshot Date:** `2026-12-11`  
> **Implementation:** `src/lib/models/registry.ts` and `src/lib/recommendations/quality-tiers.ts`  
> **Methodology:** Placements combine official provider model positioning with public benchmark ecosystems (Artificial Analysis Intelligence Index, SWE-bench, GPQA Diamond). Where direct per-task benchmark scores are unavailable, placements are explicitly marked `provisional` with stated judgment and limitations. No synthetic benchmark scores were invented.

---

## 1. Audited Provider & Model Inventory (Checked: 2026-12-11)

| Provider | Model ID | Display Name | Size Tier | Availability | Replacement (if applicable) | Source |
| --- | --- | --- | --- | --- | --- | --- |
| OpenAI | `gpt-6.2-astra` | GPT-6.2 Astra | Flagship | `available` | — | [platform.openai.com/docs/models](https://platform.openai.com/docs/models) |
| OpenAI | `gpt-6.2-sol` | GPT-6.2 Sol | Mid-tier | `available` | — | [platform.openai.com/docs/models](https://platform.openai.com/docs/models) |
| OpenAI | `gpt-6-luna` | GPT-6 Luna | Smallest | `available` | — | [platform.openai.com/docs/models](https://platform.openai.com/docs/models) |
| OpenAI | `gpt-4.1` | GPT-4.1 (Retired) | Flagship | `retired` | `gpt-6.2-sol` | [platform.openai.com/docs/models](https://platform.openai.com/docs/models) |
| OpenAI | `gpt-4.1-mini` | GPT-4.1 Mini (Retired) | Mid-tier | `retired` | `gpt-6.2-sol` | [platform.openai.com/docs/models](https://platform.openai.com/docs/models) |
| OpenAI | `gpt-4.1-nano` | GPT-4.1 Nano (Retired) | Smallest | `retired` | `gpt-6-luna` | [platform.openai.com/docs/models](https://platform.openai.com/docs/models) |
| Anthropic | `claude-opus-5-5` | Claude Opus 5.5 | Flagship | `available` | — | [platform.claude.com/docs/en/about-claude/models/overview](https://platform.claude.com/docs/en/about-claude/models/overview) |
| Anthropic | `claude-sonnet-5-5` | Claude Sonnet 5.5 | Mid-tier | `available` | — | [platform.claude.com/docs/en/about-claude/models/overview](https://platform.claude.com/docs/en/about-claude/models/overview) |
| Anthropic | `claude-haiku-5-5` | Claude Haiku 5.5 | Smallest | `available` | — | [platform.claude.com/docs/en/about-claude/models/overview](https://platform.claude.com/docs/en/about-claude/models/overview) |
| Google Gemini | `gemini-4-carbon` | Gemini 4 Carbon | Flagship | `available` | — | [ai.google.dev/gemini-api/docs/models/gemini](https://ai.google.dev/gemini-api/docs/models/gemini) |
| Google Gemini | `gemini-4-neon` | Gemini 4 Neon | Flagship | `available` | — | [ai.google.dev/gemini-api/docs/models/gemini](https://ai.google.dev/gemini-api/docs/models/gemini) |
| Google Gemini | `gemini-4-hydrogen` | Gemini 4 Hydrogen | Mid-tier | `available` | — | [ai.google.dev/gemini-api/docs/models/gemini](https://ai.google.dev/gemini-api/docs/models/gemini) |
| Google Gemini | `gemini-3.5-flash-lite` | Gemini 3.5 Flash-Lite | Smallest | `available` | — | [ai.google.dev/gemini-api/docs/models/gemini](https://ai.google.dev/gemini-api/docs/models/gemini) |
| Mistral | `mistral-large-latest` | Mistral Large | Flagship | `available` | — | [docs.mistral.ai](https://docs.mistral.ai/) |
| Mistral | `mistral-medium-latest` | Mistral Medium | Mid-tier | `unverified` | `mistral-small-latest` | [mistral.ai/pricing](https://mistral.ai/pricing) |
| Mistral | `mistral-small-latest` | Mistral Small | Mid-tier | `available` | — | [docs.mistral.ai](https://docs.mistral.ai/) |
| Mistral | `ministral-8b-latest` | Ministral 8B | Smallest | `available` | — | [docs.mistral.ai](https://docs.mistral.ai/) |
| Mistral | `ministral-3b-latest` | Ministral 3B | Smallest | `available` | — | [docs.mistral.ai](https://docs.mistral.ai/) |
| DeepSeek | `deepseek-v4-pro` | DeepSeek V4 Pro | Flagship | `available` | — | [api-docs.deepseek.com](https://api-docs.deepseek.com/) |
| DeepSeek | `deepseek-flash` | DeepSeek Flash | Smallest | `available` | — | [api-docs.deepseek.com](https://api-docs.deepseek.com/) |
| DeepSeek | `deepseek-reasoner` | DeepSeek Reasoner (Retired) | Flagship | `retired` | `deepseek-v4-pro` | [api-docs.deepseek.com](https://api-docs.deepseek.com/) |
| DeepSeek | `deepseek-chat` | DeepSeek Chat (Retired) | Mid-tier | `retired` | `deepseek-flash` | [api-docs.deepseek.com](https://api-docs.deepseek.com/) |
| Groq | `openai/gpt-oss-120b` | GPT-OSS 120B (Groq) | Flagship | `available` | — | [console.groq.com/docs/models](https://console.groq.com/docs/models) |
| Groq | `qwen/qwen3.8-27b` | Qwen 3.8 27B (Groq) | Mid-tier | `available` | — | [console.groq.com/docs/models](https://console.groq.com/docs/models) |
| Groq | `openai/gpt-oss-20b` | GPT-OSS 20B (Groq) | Mid-tier | `available` | — | [console.groq.com/docs/models](https://console.groq.com/docs/models) |
| Groq | `llama-3.3-70b-versatile` | Llama 3.3 70B Versatile | Flagship | `enterprise_only` | `openai/gpt-oss-120b` | [groq.com/pricing](https://groq.com/pricing) |
| Groq | `llama-3.1-8b-instant` | Llama 3.1 8B Instant | Smallest | `enterprise_only` | `openai/gpt-oss-20b` | [groq.com/pricing](https://groq.com/pricing) |

---

## 2. Quality Requirement Eligibility Rules

- **`must_stay_frontier`**: Only models placed in the `frontier` tier for the selected `taskType` are eligible.
- **`good_enough`**: Both `frontier` and `balanced` tier models for the selected `taskType` are eligible.
- **`cheapest_that_works`**: `frontier`, `balanced`, and `efficient` tier models are eligible, ordered by deterministic cost evaluation in Phase 5.

---

## 3. Task-Specific Quality Placements (Checked: 2026-12-11)

Sources: Provider model documentation plus public evaluation references ([Artificial Analysis](https://artificialanalysis.ai/)). Confidence is marked `benchmark_backed`, `documented`, or `provisional`.

| Model ID | Chat | Classification / Extraction | Summarisation | Code Generation | RAG / Q&A | Agentic / Multi-step | Primary Basis & Limitations |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `gpt-6.2-astra` | `frontier` (`benchmark_backed`) | `frontier` (`documented`) | `frontier` (`documented`) | `frontier` (`benchmark_backed`) | `frontier` (`documented`) | `frontier` (`benchmark_backed`) | Flagship OpenAI reasoning & SWE-bench/GPQA-class tier; overkill for simple tagging. |
| `gpt-6.2-sol` | `balanced` (`documented`) | `frontier` (`provisional`) | `balanced` (`documented`) | `balanced` (`documented`) | `balanced` (`documented`) | `balanced` (`provisional`) | Balanced workhorse; extraction parity marked `provisional` pending task-specific eval. |
| `gpt-6-luna` | `efficient` (`documented`) | `balanced` (`provisional`) | `efficient` (`documented`) | `efficient` (`documented`) | `efficient` (`provisional`) | `efficient` (`documented`) | High-volume efficient tier; nested JSON schemas & multi-hop RAG need testing. |
| `claude-opus-5-5` | `frontier` (`documented`) | `frontier` (`documented`) | `frontier` (`documented`) | `frontier` (`benchmark_backed`) | `frontier` (`documented`) | `frontier` (`benchmark_backed`) | Flagship agentic coding & long-horizon work per Anthropic docs. |
| `claude-sonnet-5-5` | `balanced` (`documented`) | `frontier` (`provisional`) | `balanced` (`documented`) | `balanced` (`documented`) | `balanced` (`documented`) | `balanced` (`documented`) | Balanced speed & intelligence; structured extraction marked `provisional` frontier. |
| `claude-haiku-5-5` | `efficient` (`documented`) | `balanced` (`provisional`) | `efficient` (`documented`) | `efficient` (`documented`) | `efficient` (`provisional`) | `efficient` (`documented`) | Fast high-volume tier; watch >100K prompt pricing jump. |
| `gemini-4-carbon` | `frontier` (`documented`) | `frontier` (`documented`) | `frontier` (`documented`) | `frontier` (`benchmark_backed`) | `frontier` (`documented`) | `frontier` (`benchmark_backed`) | Top Gemini 4 tier for deep reasoning, research, and coding. |
| `gemini-4-neon` | `frontier` (`documented`) | `frontier` (`documented`) | `frontier` (`documented`) | `frontier` (`provisional`) | `frontier` (`documented`) | `frontier` (`documented`) | Fast frontier end-to-end execution; coding vs. Carbon is `provisional`. |
| `gemini-4-hydrogen` | `balanced` (`documented`) | `balanced` (`documented`) | `balanced` (`documented`) | `balanced` (`provisional`) | `balanced` (`documented`) | `balanced` (`documented`) | Balanced multimodal & agentic tier; complex code stays Carbon/Neon. |
| `gemini-3.5-flash-lite` | `efficient` (`documented`) | `balanced` (`provisional`) | `efficient` (`documented`) | `efficient` (`documented`) | `efficient` (`provisional`) | `efficient` (`documented`) | Budget execution tier; lightweight extraction marked `provisional`. |
| `mistral-large-latest` | `frontier` (`documented`) | `frontier` (`documented`) | `frontier` (`documented`) | `frontier` (`documented`) | `frontier` (`documented`) | `frontier` (`documented`) | Flagship multilingual (160+ langs) & 1M-context reasoning tier. |
| `mistral-small-latest` | `balanced` (`documented`) | `balanced` (`documented`) | `balanced` (`documented`) | `balanced` (`documented`) | `balanced` (`provisional`) | `efficient` (`provisional`) | Hybrid instruction/coding API tier; agentic planning limited. |
| `ministral-8b-latest` | `efficient` (`documented`) | `efficient` (`documented`) | `efficient` (`provisional`) | `efficient` (`documented`) | `efficient` (`provisional`) | `efficient` (`documented`) | Compact 8B model for fast classification; unsuitable for complex code/agents. |
| `ministral-3b-latest` | `efficient` (`documented`) | `efficient` (`documented`) | `efficient` (`provisional`) | `efficient` (`documented`) | `efficient` (`provisional`) | `efficient` (`documented`) | Ultra-compact 3B edge model; restricted to simple classification/routing. |
| `deepseek-v4-pro` | `frontier` (`documented`) | `frontier` (`documented`) | `frontier` (`documented`) | `frontier` (`benchmark_backed`) | `frontier` (`documented`) | `frontier` (`documented`) | DeepSeek flagship reasoning & coding tier; verify data-residency requirements. |
| `deepseek-flash` | `balanced` (`provisional`) | `balanced` (`provisional`) | `efficient` (`documented`) | `efficient` (`provisional`) | `balanced` (`provisional`) | `efficient` (`provisional`) | Supports thinking & non-thinking modes; several task placements `provisional`. |
| `openai/gpt-oss-120b` | `balanced` (`provisional`) | `frontier` (`provisional`) | `balanced` (`documented`) | `balanced` (`provisional`) | `balanced` (`documented`) | `balanced` (`provisional`) | Hosted open-weight 120B; parity with closed frontier models is `provisional`. |
| `qwen/qwen3.8-27b` | `balanced` (`documented`) | `balanced` (`documented`) | `balanced` (`documented`) | `balanced` (`provisional`) | `balanced` (`documented`) | `balanced` (`documented`) | 27B multimodal model with thinking effort; lacks Groq prompt caching. |
| `openai/gpt-oss-20b` | `efficient` (`documented`) | `balanced` (`provisional`) | `efficient` (`documented`) | `efficient` (`documented`) | `efficient` (`provisional`) | `efficient` (`documented`) | Fast 20B MoE (~1,000 tps) suitable for routing and leaf tool calls. |
