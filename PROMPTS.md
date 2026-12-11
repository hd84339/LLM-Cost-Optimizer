# AI Extraction Prompts & Guardrails — TokenWise

> **Status:** Initialized in Phase 0. Plain-English workload extraction system prompts, JSON/Zod output contracts, token limits, and failure fallbacks will be documented in **Phase 3**.

## Invariants (Established in Phase 0)
- The LLM is strictly limited to extracting structured workload fields from plain English.
- The LLM must never compute financial savings, invent prices, or select recommendations.
- All model outputs must pass strict Zod validation before entering application state.
