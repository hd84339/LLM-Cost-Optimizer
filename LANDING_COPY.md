# Landing Page Copy — TokenWise

> **Status:** Implemented in Phase 1 (`src/app/page.tsx` and `src/components/features/landing/*`).

## Brand & Navigation
- **Identity:** TokenWise by Meterline
- **Tagline:** Optimize your AI spend. Keep your intelligence.
- **Navigation Links:** How it works, Capabilities, Sample report, Providers, Security, FAQ
- **Primary Header CTA:** Analyze my LLM costs (`/analyze`)

## Hero Section
- **Eyebrow:** Meterline · LLM Cost Intelligence
- **Headline:** Optimize your AI spend. Keep your intelligence.
- **Subheadline:** TokenWise turns multi-provider LLM usage into deterministic cost models. Identify safe model downgrades, prompt caching gains, batch windows, intelligent routing, and committed-capacity discounts without sacrificing output quality.
- **Primary CTA:** Analyze my LLM costs (`/analyze`)
- **Secondary CTA:** See how it works (`#how-it-works`)
- **Trust Pillars:**
  - Deterministic math — Prices and discounts come strictly from verified registries.
  - Quality-tier guardrails — Recommendations stay constrained by documented task tiers.
  - Multi-provider scope — Model OpenAI, Anthropic, Google, and custom APIs together.
- **Hero Snapshot Card:** Explicitly badged `Illustrative Sample` (`$18,400` current baseline vs. `$8,850` optimized target, `-51.9% projected`, with sample disclaimer).

## Problem Section
- **Eyebrow:** The Cost Problem
- **Heading:** Most LLM bills inflate from architecture defaults, not token demand
- **Subheadline:** Shipping fast with a single flagship model works for prototypes. At production scale, unsegmented traffic quietly multiplies your monthly inference spend.
- **Cards:**
  1. Frontier models on routine tasks
  2. Uncached system prompts & context
  3. Synchronous pricing for async work
  4. Opaque multi-provider unit costs

## How It Works Section
- **Eyebrow:** How It Works
- **Heading:** Plain-English intake meets deterministic financial modeling
- **Subheadline:** TokenWise separates natural-language convenience from financial math so every dollar and percentage in your report is auditable.
- **Steps:**
  - `STEP 01` — Capture your workload profile (plain English or structured inputs, Zod-validated with manual override)
  - `STEP 02` — Evaluate against deterministic pricing (documented pricing tables and quality-tier constraints; prevents double-counted discounts)
  - `STEP 03` — Review & share your savings plan (per-lever reductions, trade-offs, target model recommendations, shareable report)

## Optimization Capabilities Section
- **Eyebrow:** Optimization Capabilities
- **Heading:** Five deterministic levers modeled together
- **Levers:**
  1. Model downgrade (`Quality-tier constrained`)
  2. Prompt caching (`Repeated prefix reuse`)
  3. Batch pricing (`Asynchronous windows`)
  4. Intelligent routing (`Complexity splitting`)
  5. Committed capacity (`Predictable baseline`)

## Illustrative Sample Report Section
- **Eyebrow:** Report Preview
- **Heading:** Clear unit economics, structured for engineering review
- **Label & Notice:** Badged `Illustrative Sample Data` with an explicit note stating the numbers demonstrate report layout only and do not represent live provider quotes or real customer accounts.
- **Sample Summary:** `$18,400/mo` sample baseline vs. `$8,850/mo` sample optimized (`$9,550/mo` / `51.9%` illustrative reduction) across three sample workloads: Customer support triage, Document RAG assistant, and Nightly compliance evals.

## Supported Providers Section
- **Eyebrow:** Supported Providers
- **Heading:** Compare workloads across six verified model providers
- **Providers:** OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, Groq (Hosted Open-Weight) — all backed by the verified `2026-12-11` official pricing registry (`PRICING_SOURCES.md`).

## Labelled Illustrative / Mock Social Proof
> **Transparency Note:** No fabricated customer logos or fake testimonials are published as real user endorsements. Instead, the landing page uses an explicitly labeled illustrative preview card and clearly documented sample output numbers:
- `Illustrative Sample` Hero Preview Card: `$18,400` current baseline vs. `$8,850` optimized target (`-51.9% projected`, explicitly badged *"Illustrative sample estimate"*).
- `Illustrative Sample Data` Benchmark Walkthrough (`SampleReportPreview`): three representative team workload scenarios (Customer support triage, Document RAG assistant, Nightly compliance evals) with an explicit footer disclaimer stating numbers demonstrate report layout only and do not represent real customer accounts.

## Privacy & Security Section
- **Eyebrow:** Privacy & Security
- **Heading:** Engineered for FinOps trust and strict data boundaries
- **Controls:** No production prompt ingestion required; strict server-only credential boundaries; Zod-validated AI intake & manual fallback; zero LLM involvement in financial math.

## FAQ Section
- **Eyebrow:** FAQ
- **Heading:** Common engineering & architecture questions
- **Questions:**
  1. How does TokenWise calculate cost savings?
  2. Will model downgrade recommendations hurt output quality?
  3. Can I configure workloads without using plain-English AI intake?
  4. How are overlapping optimizations like caching and batching handled?
  5. Do I need to share API keys or production user prompts?
