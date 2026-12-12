# LLM Pricing Sources — TokenWise

> **Snapshot Date:** `2026-12-11`  
> **Implementation:** `src/lib/pricing/registry.ts` (`MODEL_PRICING_REGISTRY`)  
> **Policy:** All prices are billed in **USD per 1 million tokens (`per_1M_tokens`)** and traced directly to official provider pricing/documentation pages. Unverified, retired, or contact-sales rates are never fabricated or inferred from third-party aggregators.

---

## 1. Official Primary Sources

| Provider | Official Source URL | Date Checked |
| --- | --- | --- |
| OpenAI | https://openai.com/api/pricing/ | 2026-12-11 |
| Anthropic | https://platform.claude.com/docs/en/about-claude/pricing | 2026-12-11 |
| Google Gemini | https://ai.google.dev/gemini-api/docs/pricing | 2026-12-11 |
| Mistral | https://mistral.ai/pricing | 2026-12-11 |
| DeepSeek | https://api-docs.deepseek.com/ | 2026-12-11 |
| Groq | https://groq.com/pricing & https://console.groq.com/docs/prompt-caching | 2026-12-11 |

---

## 2. Verified Active Models (`availabilityStatus = "available"`)

| Provider | Model ID | Standard Input / 1M | Standard Output / 1M | Prompt Caching | Batch Pricing | Notes & Limitations |
| --- | --- | --- | --- | --- | --- | --- |
| OpenAI | `gpt-6.2-astra` | `$8.00` | `$40.00` | Auto (>=1,024 tok): `$0.40` read (95% off) | `$4.00` / `$20.00` (50% off, 24h) | Fast/priority speed tiers carry multipliers. |
| OpenAI | `gpt-6.2-sol` | `$2.00` | `$10.00` | Auto (>=1,024 tok): `$0.10` read (95% off) | `$1.00` / `$5.00` (50% off, 24h) | Exact prefix match required from start of prompt. |
| OpenAI | `gpt-6-luna` | `$0.10` | `$0.50` | Auto (>=1,024 tok): `$0.01` read (90% off) | `$0.05` / `$0.25` (50% off, Batch/Flex) | High-efficiency GPT-6 tier. |
| Anthropic | `claude-opus-5-5` | `$4.00` | `$20.00` | Explicit (>=512 tok): `$0.20` read; `$5.00` (5m) / `$8.00` (1h) write | `$2.00` / `$10.00` (50% off, 24h; stacks best-effort) | 1M context window standard. |
| Anthropic | `claude-sonnet-5-5` | `$2.00` | `$10.00` | Explicit (>=512 tok): `$0.10` read; `$2.50` (5m) / `$4.00` (1h) write | `$1.00` / `$5.00` (50% off, 24h; stacks best-effort) | 5x output-to-input ratio. |
| Anthropic | `claude-haiku-5-5` | `$0.10` (<=100K) / `$0.50` (>100K) | `$0.50` (<=100K) / `$2.50` (>100K) | Explicit (>=512 tok): `$0.01` read (<=100K); `$0.125` (5m) / `$0.20` (1h) write | `$0.05` / `$0.25` (<=100K, 50% off) | Prompts >100K tokens jump to `$0.50` / `$2.50` and `$0.05` cache read. |
| Google Gemini | `gemini-4-carbon` | `$4.00` | `$20.00` | Implicit only: `$0.20` read (95% off) | `$2.00` / `$10.00` (50% off, 24h) | Paid tier only; output includes thinking tokens. Explicit `cachedContents` unsupported. |
| Google Gemini | `gemini-4-neon` | `$3.00` | `$15.00` | Implicit only: `$0.15` read (95% off) | `$1.50` / `$7.50` (50% off, 24h) | Paid tier only; output includes thinking tokens. |
| Google Gemini | `gemini-4-hydrogen` | `$1.50` | `$7.50` | Implicit (>=4,096 tok): ~95% off documented; explicit table cell not published (`null`) | 50% off policy (`null` explicit cell) | Thinking tokens count as output. |
| Google Gemini | `gemini-3.5-flash-lite` | `$0.30` | `$2.50` | Explicit: `$0.03` read; `$1.00 / 1M / hr` storage | 50% off policy (`null` explicit cell) | Paid-tier pricing shown; Free tier lacks data privacy. |
| Mistral | `mistral-large-latest` | `$0.70` | `$2.10` | Auto (64-tok blocks): `$0.07` read (90% off) | 50% off Batch API | EU regional endpoints add +10% surcharge. |
| Mistral | `mistral-small-latest` | `$0.15` | `$0.60` | Not published (`—` on official table; `supported: false`) | 50% off Batch API | Verified on Mistral Small 4 USD pricing. |
| Mistral | `ministral-8b-latest` | `$0.15` | `$0.15` | Not published (`—` on official table; `supported: false`) | 50% off Batch API | Ministral 3 (8B) USD rate. |
| Mistral | `ministral-3b-latest` | `$0.10` | `$0.10` | Not published (`—` on official table; `supported: false`) | 50% off Batch API | Ministral 3 (3B) USD rate. |
| DeepSeek | `deepseek-v4-pro` | `$1.32` Peak / `$0.66` Off-Peak | `$3.96` Peak / `$1.98` Off-Peak | Auto: `$0.044` Peak / `$0.022` Off-Peak read | Not supported (`supported: false`) | Peak: Mon–Fri 01:00–04:00 & 06:00–10:00 UTC (excl. Chinese holidays). Off-Peak is 50% off. |
| DeepSeek | `deepseek-flash` | `$0.30` Peak / `$0.15` Off-Peak | `$1.20` Peak / `$0.60` Off-Peak | Auto: `$0.006` Peak / `$0.003` Off-Peak read | Not supported (`supported: false`) | No separate Batch API; schedule async work in Off-Peak UTC windows for 50% off. |
| Groq | `openai/gpt-oss-120b` | `$0.33` | `$0.71` | Auto: 50% off cached input hits (`console.groq.com/docs/prompt-caching`) | 50% off (24h–7d Batch API) | Batch and prompt caching do NOT stack on Groq. |
| Groq | `qwen/qwen3.8-27b` | `$0.80` | `$4.00` | Not supported (absent from Groq prompt caching doc) | 50% off (24h–7d Batch API) | 16,384 max completion tokens. |
| Groq | `openai/gpt-oss-20b` | `$0.17` | `$0.36` | Auto: 50% off cached input hits | 50% off (24h–7d Batch API) | Batch and prompt caching do NOT stack on Groq. |

---

## 3. Retired, Enterprise-Only, and Unverified Models (`standardPricing = null`)

| Provider | Model ID | Status | Replacement | Reason |
| --- | --- | --- | --- | --- |
| OpenAI | `gpt-4.1` | `retired` | `gpt-6.2-sol` | Deprecated/shut down on OpenAI platform; historical pricing omitted. |
| OpenAI | `gpt-4.1-mini` | `retired` | `gpt-6.2-sol` | Deprecated/shut down on OpenAI platform; historical pricing omitted. |
| OpenAI | `gpt-4.1-nano` | `retired` | `gpt-6-luna` | Shut down per OpenAI lifecycle docs; historical pricing omitted. |
| Mistral | `mistral-medium-latest` | `unverified` | `mistral-small-latest` | Omitted from Mistral's current primary pricing summary; third-party aggregator numbers excluded. |
| DeepSeek | `deepseek-reasoner` | `retired` | `deepseek-v4-pro` | Legacy alias retired per DeepSeek API changelog. |
| DeepSeek | `deepseek-chat` | `retired` | `deepseek-flash` | Legacy alias retired per DeepSeek API changelog. |
| Groq | `llama-3.3-70b-versatile` | `enterprise_only` | `openai/gpt-oss-120b` | Shifted to Enterprise / Contact Sales on `groq.com/pricing`; no public self-serve token rate. |
| Groq | `llama-3.1-8b-instant` | `enterprise_only` | `openai/gpt-oss-20b` | Shifted to Enterprise / Contact Sales on `groq.com/pricing`; no public self-serve token rate. |
