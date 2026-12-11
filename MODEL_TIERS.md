# Provider Model Registry & Quality Tiers — TokenWise

> **Status:** Provider and model catalog verified and documented in **Phase 2** (`src/lib/models/registry.ts`). Pricing figures (`PRICING_SOURCES.md`) and numeric quality-tier downgrade evaluation rules are scheduled for **Phase 4** and **Phase 5**.

## 1. Verified Provider & Model Registry (Checked: 2026-12-11)

All model IDs in `src/lib/models/registry.ts` were verified against official provider documentation via live web lookup on **2026-12-11**. No model names were invented, and no pricing or synthetic benchmark claims are included in Phase 2.

| Provider | Hosting | Tier | Model ID | Display Name | Official Source | Checked Date |
| --- | --- | --- | --- | --- | --- | --- |
| OpenAI | First-party | Flagship | `gpt-6.2-astra` | GPT-6.2 Astra | [platform.openai.com/docs/models](https://platform.openai.com/docs/models) | 2026-12-11 |
| OpenAI | First-party | Mid-tier | `gpt-6.2-sol` | GPT-6.2 Sol | [platform.openai.com/docs/models](https://platform.openai.com/docs/models) | 2026-12-11 |
| OpenAI | First-party | Smallest | `gpt-6-luna` | GPT-6 Luna | [platform.openai.com/docs/models](https://platform.openai.com/docs/models) | 2026-12-11 |
| OpenAI | First-party | Flagship | `gpt-4.1` | GPT-4.1 | [platform.openai.com/docs/models](https://platform.openai.com/docs/models) | 2026-12-11 |
| OpenAI | First-party | Mid-tier | `gpt-4.1-mini` | GPT-4.1 Mini | [platform.openai.com/docs/models](https://platform.openai.com/docs/models) | 2026-12-11 |
| OpenAI | First-party | Smallest | `gpt-4.1-nano` | GPT-4.1 Nano | [platform.openai.com/docs/models](https://platform.openai.com/docs/models) | 2026-12-11 |
| Anthropic | First-party | Flagship | `claude-opus-5-5` | Claude Opus 5.5 | [platform.claude.com/docs/en/about-claude/models/overview](https://platform.claude.com/docs/en/about-claude/models/overview) | 2026-12-11 |
| Anthropic | First-party | Mid-tier | `claude-sonnet-5-5` | Claude Sonnet 5.5 | [platform.claude.com/docs/en/about-claude/models/overview](https://platform.claude.com/docs/en/about-claude/models/overview) | 2026-12-11 |
| Anthropic | First-party | Smallest | `claude-haiku-5-5` | Claude Haiku 5.5 | [platform.claude.com/docs/en/about-claude/models/overview](https://platform.claude.com/docs/en/about-claude/models/overview) | 2026-12-11 |
| Google Gemini | First-party | Flagship | `gemini-4-carbon` | Gemini 4 Carbon | [ai.google.dev/gemini-api/docs/models/gemini](https://ai.google.dev/gemini-api/docs/models/gemini) | 2026-12-11 |
| Google Gemini | First-party | Flagship | `gemini-4-neon` | Gemini 4 Neon | [ai.google.dev/gemini-api/docs/models/gemini](https://ai.google.dev/gemini-api/docs/models/gemini) | 2026-12-11 |
| Google Gemini | First-party | Mid-tier | `gemini-4-hydrogen` | Gemini 4 Hydrogen | [ai.google.dev/gemini-api/docs/models/gemini](https://ai.google.dev/gemini-api/docs/models/gemini) | 2026-12-11 |
| Google Gemini | First-party | Smallest | `gemini-3.5-flash-lite` | Gemini 3.5 Flash-Lite | [ai.google.dev/gemini-api/docs/models/gemini](https://ai.google.dev/gemini-api/docs/models/gemini) | 2026-12-11 |
| Mistral | First-party | Flagship | `mistral-large-latest` | Mistral Large | [docs.mistral.ai](https://docs.mistral.ai/) | 2026-12-11 |
| Mistral | First-party | Mid-tier | `mistral-medium-latest` | Mistral Medium | [docs.mistral.ai](https://docs.mistral.ai/) | 2026-12-11 |
| Mistral | First-party | Mid-tier | `mistral-small-latest` | Mistral Small | [docs.mistral.ai](https://docs.mistral.ai/) | 2026-12-11 |
| Mistral | First-party | Smallest | `ministral-8b-latest` | Ministral 8B | [docs.mistral.ai](https://docs.mistral.ai/) | 2026-12-11 |
| Mistral | First-party | Smallest | `ministral-3b-latest` | Ministral 3B | [docs.mistral.ai](https://docs.mistral.ai/) | 2026-12-11 |
| DeepSeek | First-party | Flagship | `deepseek-v4-pro` | DeepSeek V4 Pro | [api-docs.deepseek.com](https://api-docs.deepseek.com/) | 2026-12-11 |
| DeepSeek | First-party | Flagship | `deepseek-reasoner` | DeepSeek Reasoner | [api-docs.deepseek.com](https://api-docs.deepseek.com/) | 2026-12-11 |
| DeepSeek | First-party | Mid-tier | `deepseek-chat` | DeepSeek Chat | [api-docs.deepseek.com](https://api-docs.deepseek.com/) | 2026-12-11 |
| DeepSeek | First-party | Smallest | `deepseek-flash` | DeepSeek Flash | [api-docs.deepseek.com](https://api-docs.deepseek.com/) | 2026-12-11 |
| Groq | Hosted Open-Weight | Flagship | `openai/gpt-oss-120b` | GPT-OSS 120B (Groq) | [console.groq.com/docs/models](https://console.groq.com/docs/models) | 2026-12-11 |
| Groq | Hosted Open-Weight | Flagship | `llama-3.3-70b-versatile` | Llama 3.3 70B Versatile (Groq) | [console.groq.com/docs/models](https://console.groq.com/docs/models) | 2026-12-11 |
| Groq | Hosted Open-Weight | Mid-tier | `qwen/qwen3.8-27b` | Qwen 3.8 27B (Groq) | [console.groq.com/docs/models](https://console.groq.com/docs/models) | 2026-12-11 |
| Groq | Hosted Open-Weight | Mid-tier | `openai/gpt-oss-20b` | GPT-OSS 20B (Groq) | [console.groq.com/docs/models](https://console.groq.com/docs/models) | 2026-12-11 |
| Groq | Hosted Open-Weight | Smallest | `llama-3.1-8b-instant` | Llama 3.1 8B Instant (Groq) | [console.groq.com/docs/models](https://console.groq.com/docs/models) | 2026-12-11 |

## 2. Planned Phase 4 Extensions
- Detailed quality-tier capability matrix (`frontier`, `balanced`, `efficient`)
- Allowed downgrade paths per task type & quality requirement
- Benchmark and documentation citations paired with `PRICING_SOURCES.md`
