# Test Ledger — TokenWise

This document tracks actual test suites, coverage scope, and observed verification results across phases.

## Test Infrastructure (Configured in Phase 0)
- **Unit / Component Tests:** Vitest + jsdom + `@testing-library/react` (`vitest.config.ts`)
- **End-to-End Tests:** Playwright (`playwright.config.ts`, Chromium)
- **Static Checks:** TypeScript (`npm run typecheck`) and ESLint (`npm run lint`)

## Implemented Test Suites

### Phase 0
1. `tests/unit/env.test.ts`
   - Verifies public environment defaults and URL validation via `parsePublicEnv`.
   - Verifies server environment defaults (LLM budget, request timeout, rate limit bounds) and negative budget rejection via `parseServerEnv`.
   - Verifies `assertServerContext` throws when a browser context (`window`) is present.
2. `tests/e2e/health.spec.ts`
   - Smoke test verifying `/` renders the `TokenWise` Phase 0 heading.
   - Smoke test verifying `GET /api/health` returns HTTP `200` with `{ status: "ok", service: "tokenwise" }`.

### Phase 1
1. `tests/unit/landing.test.tsx`
   - Verifies landing page headline, primary CTA (`/analyze`), secondary CTA (`#how-it-works`), explicit illustrative sample data disclosures, all 5 optimization capabilities, accessible FAQ `aria-expanded` toggle, mobile navigation toggle, and `/analyze` placeholder shell.
2. `tests/e2e/health.spec.ts` (updated) & `tests/e2e/landing.spec.ts`
   - Verifies desktop (`1440x900`) and mobile (`375x812`) rendering with single `<h1>` and zero horizontal overflow.
   - Verifies FAQ interaction, mobile drawer open/navigation, CTA navigation to `/analyze`, and `/api/health` `200 OK`.

### Phase 2
1. `tests/unit/workload.test.tsx` (8 tests)
   - Verifies all 6 required providers include flagship, mid-tier, and smallest models.
   - Verifies valid workload acceptance, negative/invalid value rejection, out-of-range percentage (`<0` or `>100`) rejection, and provider/model mismatch rejection.
   - Verifies `saveWorkloadsState` / `loadWorkloadsState` round-trip and crash-safe recovery from malformed JSON and outdated schema versions.
   - Verifies `WorkloadWorkspace` adds separate workloads, removes only the selected record, and restores saved workloads on remount.
2. `tests/e2e/workload.spec.ts` (2 tests)
   - Verifies creating, editing, provider-model filtering, switching without data loss, persistence across `page.reload()`, mobile (`375x812`) zero horizontal overflow, and selective deletion.
   - Verifies graceful recovery banner when `localStorage` contains malformed JSON.

### Phase 3
1. `tests/unit/ai-extraction.server.test.ts` (6 tests, Node environment)
   - Verifies extraction of complete and partial workload descriptions with `explicit` / `inferred` / `missing` provenance.
   - Verifies unsupported providers/models and out-of-range numeric values are cleared (`null` / `missing`) and flagged with warnings rather than invented.
   - Verifies malformed non-JSON responses, Zod schema failures, missing API keys (`503`), upstream provider errors (`502`), and timeouts (`504`).
   - Verifies `/api/ai/extract-workload` route validation (`400`), missing-key fallback (`503`), and IP rate limiting (`429`).
2. `tests/unit/ai-intake.test.tsx` (2 tests, jsdom)
   - Verifies blocking confirmation until missing fields are filled, editing extracted fields before confirmation, and adding confirmed workloads into Phase 2 `WorkloadWorkspace`.
   - Verifies Phase 2 manual workload creation continues working independently when AI extraction fails.
3. `tests/e2e/ai-intake.spec.ts` (2 Playwright tests)
   - Mocks `/api/ai/extract-workload` to test plain-English extraction, missing-field completion, confirmation into Phase 2 storage, reload persistence, and desktop (`1440x900`) / mobile (`375x812`) layouts.
   - Verifies fallback to manual Phase 2 workload creation when AI endpoint returns `503`.

### Phase 4
1. `tests/unit/pricing-and-tiers.test.ts` (9 tests)
   - Verifies every pricing record maps to a valid provider and exact `MODEL_CATALOG` ID.
   - Verifies non-negative USD per 1M token pricing, official `https://` source URLs, checked dates, and staleness helper.
   - Verifies missing prompt caching prices and unsupported batch pricing are represented cleanly (`supported: false` / `null`) without inventing numbers.
   - Verifies retired (`gpt-4.1*`, `deepseek-chat`, `deepseek-reasoner`), `enterprise_only` (`llama-*` on Groq), and `unverified` (`mistral-medium-latest`) models are excluded from `getAvailablePricedModels()` and `getSelectableModelsForProvider()`.
   - Verifies all active priced models have task-specific quality placements across all 6 task types with non-empty evidence, limitations, sources, and requirement eligibility checks.
   - Verifies Phase 2 saved workload compatibility (including legacy retired IDs) and Phase 3 AI recognition/retired-model warning behavior.

## Latest Observed Run Results
- **2026-12-12 (Phase 4):**
  - `npm run typecheck`: Passed (0 errors).
  - `npm run lint`: Passed (0 errors/warnings).
  - `npm run build`: Passed (Turbopack production build succeeded).
  - `npm run test`: Passed — `env.test.ts` (5/5) + `landing.test.tsx` (5/5) + `workload.test.tsx` (8/8) + `ai-extraction.server.test.ts` (6/6) + `ai-intake.test.tsx` (2/2) + `pricing-and-tiers.test.ts` (9/9) = **35/35 tests passed** in 23.09s (run with `BypassSandbox: true`).
  - `npm run test:e2e`: Passed — `npx playwright test --workers=1` ran all 4 files (`health.spec.ts`, `landing.spec.ts`, `workload.spec.ts`, `ai-intake.spec.ts`) = **8/8 Playwright Chromium tests passed** in 51.4s (run with `BypassSandbox: true`).

## Planned Test Suites (Phases 1–9)
- **Phase 1:** Landing layout, navigation, CTA routing, accessibility basics, responsive E2E checks.
- **Phase 2–3:** Workload Zod validation, persistence, AI extraction schema validation, timeout/fallback behavior.
- **Phase 4–5:** Deterministic cost engine math, overlapping discount guards, quality-tier downgrade bounds.
- **Phase 6–8:** Dashboard chart rendering, lead capture validation, public shareable report access.
- **Phase 9:** Full regression, security boundary tests, CI/CD automated pipeline.
