# Architecture & Requirements — TokenWise

## 1. Requirement Checklist (Reconciled Audit)

> **Source Basis:** Compiled from the TokenWise Project Master Instructions and Phase 0–1 specifications for **Meterline**. No separate external brief file was present in the repository; all requirements explicitly stated in the project specification are tracked below, and only external portal/rubric weights not provided in context remain marked for confirmation.

### Mandatory Product Features
- [x] Multi-provider LLM workload configuration *(Phase 2 — 6 verified providers, React Hook Form + Zod + localStorage persistence)*
- [x] Plain-English workload extraction using a server-side LLM with manual fallback *(Phase 3 — `POST /api/ai/extract-workload`, provenance-aware review UI, Zod validation)*
- [x] Provider pricing registry and documented quality tiers (`PRICING_SOURCES.md`, `MODEL_TIERS.md`) *(Phase 4 — typed pricing registry, caching/batch metadata, task-specific quality profiles)*
- [ ] Deterministic cost calculation engine *(Phase 5)*
- [ ] Model downgrade recommendations based on documented quality tiers *(Phase 4–5)*
- [ ] Prompt caching and batch pricing optimization *(Phase 5)*
- [ ] Intelligent model routing modeling *(Phase 5)*
- [ ] Committed-capacity discount calculations *(Phase 5)*
- [ ] Detailed optimization results dashboard with Recharts *(Phase 6)*
- [ ] Email-based lead capture & Resend transactional email *(Phase 7)*
- [ ] Public shareable reports & social previews *(Phase 8)*

### Technical & Engineering Requirements
- [x] Next.js App Router with `src/` directory and `@/*` import alias *(Phase 0)*
- [x] Strict TypeScript (`"strict": true`) with zero unnecessary `any` *(Phase 0)*
- [x] Tailwind CSS + ESLint configured *(Phase 0)*
- [x] Zod, React Hook Form, `@hookform/resolvers`, `@supabase/supabase-js`, Recharts, Lucide React installed *(Phase 0)*
- [x] Vitest, Testing Library, and Playwright configured *(Phase 0)*
- [x] `.env.example` separating public (`NEXT_PUBLIC_*`) and server-only credentials *(Phase 0)*
- [x] Consistent design system, reusable shell components, accessible semantic HTML, responsive desktop/mobile layout, and `/analyze` shell route *(Phase 1)*
- [ ] shadcn/ui-aligned form/UI primitives expanded for workload configuration *(Phase 2)*
- [ ] Cost engine isolated from React components and UI (`src/lib/cost-engine/`) *(Phase 5 — boundary enforced from Phase 0)*
- [ ] Server-side API routes for sensitive operations, AI intake, database persistence, and Resend email *(Phases 3 & 7)*
- [ ] AI guardrails: LLM only extracts workload fields; never calculates savings, invents prices, selects recommendations, or overrides pricing data; Zod validation; manual fallback; request limits, input length limits, timeouts, and strict daily API spending budget *(Phases 3 & 9)*
- [ ] Security hardening, full unit + E2E coverage, GitHub Actions CI/CD, and Vercel deployment *(Phases 9–10)*

### Required Documentation (13 Files)
- [x] `README.md`, `ARCHITECTURE.md`, `BUILD_LOG.md`, `TESTS.md` *(Initialized in Phase 0; updated continuously)*
- [x] `LANDING_COPY.md` *(Initialized in Phase 0; updated with implemented copy in Phase 1)*
- [x] `RETRO.md`, `PRICING_SOURCES.md`, `MODEL_TIERS.md`, `PROMPTS.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `CUSTOMER_CONVERSATIONS.md`, `METRICS.md` *(Initialized in Phase 0; completed in Phases 3–10 without fabrication)*

### Timeline & Submission Discipline
- [x] Conventional Commits discipline established on `main`
- [ ] Meaningful commits across at least five different calendar days within the six-day assignment window (no artificial or backdated commits)
- [ ] External submission portal link / rubric weights (only if specified outside the provided project instructions)

---

## 2. System Architecture & Dependency Rules

TokenWise follows a strict layered architecture inside `src/` so deterministic financial calculations remain testable, auditable, and independent of React rendering or LLM non-determinism.

```text
src/
├── app/                          # Next.js App Router pages & server API route handlers
│   ├── api/
│   │   ├── health/route.ts       # Phase 0 health probe
│   │   └── ai/extract-workload/route.ts # Phase 3 server-side AI intake route
│   ├── analyze/page.tsx          # Phase 2–3 workload & AI intake workspace
│   ├── layout.tsx                # Root App Router layout & metadata
│   ├── page.tsx                  # TokenWise landing page (Phase 1)
│   └── globals.css               # Design system tokens & Tailwind CSS entry
├── components/                   # Pure UI & feature presentation components
│   ├── shared/                   # Reusable design system & shell primitives
│   └── features/
│       ├── landing/              # Landing page sections (Phase 1)
│       └── workload/             # Manual editor, summary list, AI intake & review cards
├── hooks/                        # Client state hooks (useWorkloadStore, useIsHydrated)
├── lib/                          # Framework-agnostic business logic & utilities
│   ├── utils.ts                  # Shared class-name helper (`cn`)
│   ├── ai/                       # (Phase 3) Prompt builder, multi-provider REST client, normalizer
│   ├── models/registry.ts        # Verified 6-provider model catalog with availability status
│   ├── persistence/              # Versioned localStorage persistence & safe recovery (Phase 2)
│   ├── cost-engine/              # (Phase 5) Pure deterministic cost & savings calculator
│   ├── pricing/registry.ts       # (Phase 4) Typed official pricing, caching & batch metadata
│   ├── recommendations/
│   │   └── quality-tiers.ts      # (Phase 4) Task-specific quality tier profiles & eligibility
│   ├── validation/               # Zod schemas (env.ts, workload.ts, ai-intake.ts)
│   ├── security/                 # Server-only guards, AI rate limiter & daily budget cap
│   └── db/                       # (Phase 7) Supabase PostgreSQL data access layer
└── types/                        # Shared TypeScript domain contracts (zero runtime deps)
tests/
├── unit/                         # Vitest unit & component tests
└── e2e/                          # Playwright end-to-end tests
```

*(Note: Directories for later phases — `cost-engine/`, `pricing/`, `recommendations/`, and `db/` — remain omitted on disk until their dedicated phases to avoid dead stubs.)*

### Phase 2 Workload State, Validation & Persistence Design
1. **Centralized Provider/Model Registry (`src/lib/models/registry.ts`):** Holds verified providers (`openai`, `anthropic`, `google`, `mistral`, `deepseek`, `groq`) and flagship/mid-tier/smallest model entries completely separate from UI components and pricing.
2. **Schema & Cross-Field Validation (`src/lib/validation/workload.ts`):** `workloadInputSchema` validates non-negative finite numbers, `0–100` percentage bounds, supported task types & quality tiers, and rejects cross-provider model mismatches via `.superRefine()`.
3. **Hydration-Safe Persistence (`src/lib/persistence/workload-storage.ts`, `src/hooks/useWorkloadStore.ts`):**
   - `useIsHydrated()` uses `useSyncExternalStore` (`false` during SSR/initial hydration pass, `true` on client) so SSR renders loading placeholders and never overwrites existing `localStorage` data during mount.
   - Stored JSON uses a versioned envelope (`tokenwise.workloads.v1`) validated item-by-item with Zod; corrupted or outdated payloads recover cleanly to valid defaults without crashing.
   - Unsaved per-workload form drafts are preserved in memory (`draftsById`) when switching between workload cards.

### Architectural Boundaries
1. **Cost Engine Isolation:** `src/lib/cost-engine/`, `src/lib/pricing/`, and `src/lib/recommendations/` must never import `react`, `next/*`, or UI components. They accept validated TypeScript domain objects and return deterministic numeric outputs.
2. **AI Boundary:** Server-side LLM calls (Phase 3) may only extract structured workload fields into a Zod-validated schema. The LLM never computes prices, discounts, or final model recommendations.
3. **Secret Isolation:** `src/lib/security/env-guard.ts` enforces that server credentials (`SUPABASE_SERVICE_ROLE_KEY`, `LLM_API_KEY`, `RESEND_API_KEY`) are only read in server contexts and never bundled into `NEXT_PUBLIC_*` client payloads.

### Phase 3 Plain-English AI Intake & Server Boundary
1. **Server-Only LLM Adapter (`src/lib/ai/llm-client.ts`):** Uses native `fetch` with `AbortSignal.timeout(LLM_REQUEST_TIMEOUT_MS)` against OpenAI, Anthropic, or Google Gemini REST APIs. `LLM_API_KEY` is read exclusively via `getServerEnv()` and never exposed to client bundles or logged.
2. **Guardrails (`src/lib/security/ai-guardrails.ts`):** Enforces input length (`AI_INTAKE_MIN_CHARS`–`LLM_MAX_INPUT_CHARS`), fixed-window IP rate limiting, and a UTC daily USD spending budget (`LLM_DAILY_BUDGET_USD`).
3. **Two-Stage Validation (`src/lib/validation/ai-intake.ts`):** Raw LLM JSON is validated via `rawLlmExtractionPayloadSchema`, then normalized deterministically against `src/lib/models/registry.ts` preserving `explicit` / `inferred` / `missing` provenance. Final confirmation runs through Phase 2's `workloadInputSchema` and `addConfiguredWorkload()`.

### Phase 4 Pricing Registry & Quality Tiers Data Layer
1. **Model Metadata vs. Pricing Separation:** `src/lib/models/registry.ts` tracks provider/model identities, families, size tiers, and `availabilityStatus` (`available` | `retired` | `enterprise_only` | `unverified`) with `replacementModelId` migration links, while `src/lib/pricing/registry.ts` holds verified USD/1M token rates, prompt caching rules, batch rules, official source URLs, and checked dates.
2. **Task-Specific Quality Profiles (`src/lib/recommendations/quality-tiers.ts`):** Maps each active model across all 6 task types (`chat`, `classification_extraction`, `summarization`, `code_generation`, `rag_qa`, `agentic_multistep`) with explicit `confidence` (`benchmark_backed` | `documented` | `provisional`), evidence summaries, and `supportedRequirements`.
3. **Phase 5 Cost Engine Consumption:** Future Phase 5 cost calculators (`src/lib/cost-engine/`) will import `getPricingRecord`, `getAvailablePricedModels`, `getTaskPlacement`, and `isModelEligibleForRequirement` cleanly—never inventing fallback prices when `standardPricing`, `promptCaching.cacheReadPer1M`, or `batchPricing.supported` is null/false.

## 3. Data Flow Overview *(Planned Phases 2–8)*

1. **Intake (Phases 2–3):** User enters workload parameters manually or via plain-English text at `/analyze` -> validated with Zod -> stored/passed to analysis.
2. **Pricing & Optimization (Phases 4–5):** Validated workload -> deterministic lookup in `pricing/` + `recommendations/` -> pure calculation in `cost-engine/` -> structured optimization breakdown.
3. **Persistence & Sharing (Phases 7–8):** Saved reports and leads persisted via server API routes to Supabase PostgreSQL -> optional transactional summary via Resend -> read-only public report route.
