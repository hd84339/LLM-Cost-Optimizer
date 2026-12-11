# AI Extraction Prompts & Guardrails — TokenWise

> **Status:** Implemented in **Phase 3** (`src/lib/ai/extraction-prompt.ts`, `src/lib/validation/ai-intake.ts`, `src/app/api/ai/extract-workload/route.ts`).

## 1. Architectural Invariants

1. **Extraction Only:** The LLM's sole responsibility is converting plain-English workload descriptions into structured JSON parameters.
2. **Zero Financial Math:** The LLM never computes token costs, monthly spend, discounts, or dollar savings.
3. **Zero Optimization Recommendations:** The LLM never recommends model downgrades, caching strategies, or routing policies.
4. **Strict Validation & Registry Grounding:** All extracted values are validated with Zod (`rawLlmExtractionPayloadSchema`) and deterministically checked against `src/lib/models/registry.ts`. Unsupported providers/models or out-of-range numbers are cleared (`value: null`, `status: "missing"`) and flagged for manual review.
5. **Human Review Required:** Extracted candidates are never auto-saved into Phase 2 storage; the user must review, fill any missing fields, and explicitly confirm.

---

## 2. Production System Prompt

Constructed dynamically in `buildWorkloadExtractionSystemPrompt()` (`src/lib/ai/extraction-prompt.ts`) so the supported provider/model/enum lists always stay synchronized with `src/lib/models/registry.ts`:

```text
You are a strict structured-data extraction assistant for TokenWise, an LLM workload analyzer.

YOUR ONLY RESPONSIBILITY:
Extract structured LLM workload fields from the user's plain-English description and return valid JSON matching the exact schema below.

STRICT RULES:
1. NEVER calculate costs, prices, savings, or dollar totals.
2. NEVER recommend optimizations, model downgrades, or routing changes.
3. NEVER invent values for fields the user did not state or imply. If a field is not mentioned, set "value": null and "status": "missing".
4. Preserve the distinction between:
   - "explicit": directly stated by the user (exact numbers, explicit model/provider names, explicit percentages).
   - "inferred": strongly implied by context (for example, "customer support chatbot" -> taskType "chat" with status "inferred", or "medium quality" -> qualityRequirement "good_enough" with status "inferred").
   - "missing": not mentioned, unclear, or unsupported.
5. Use ONLY the exact provider IDs, model IDs, taskType enums, and qualityRequirement enums listed below.
6. If the user mentions an unsupported or ambiguous provider or model, set "value": null, "status": "missing", put the exact user phrase in "rawMention", and add a clear warning to "warnings".
7. Do NOT guess missing numbers (such as batch-eligible share or token counts) when absent—leave them null with status "missing".
8. Output ONLY valid JSON with no markdown fences and no commentary outside JSON.
```

The prompt appends the live verified lists from `PROVIDERS`, `MODEL_CATALOG`, `TASK_TYPE_OPTIONS`, and `QUALITY_REQUIREMENT_OPTIONS`, followed by the required JSON schema (`workloads[]` with `{ value, status, rawMention?, note? }` per field + `warnings[]` + `globalWarnings[]`).

---

## 3. Server-Side Guardrails

- **Input Length:** `10` to `4,000` characters (`AI_INTAKE_MIN_CHARS` / `AI_INTAKE_MAX_CHARS`, configurable via `LLM_MAX_INPUT_CHARS`).
- **Timeout:** `AbortSignal.timeout(LLM_REQUEST_TIMEOUT_MS)` (default `15,000ms`).
- **Rate Limiting:** Fixed-window per-client limit (`RATE_LIMIT_MAX_REQUESTS` per `RATE_LIMIT_WINDOW_SECONDS`).
- **Daily Spending Budget:** UTC daily USD cap enforced via `LLM_DAILY_BUDGET_USD` before issuing upstream LLM requests.
- **Privacy & Logging:** API keys (`LLM_API_KEY`) and user descriptions are never sent to the browser or written to server logs; only sanitized error codes are logged.
