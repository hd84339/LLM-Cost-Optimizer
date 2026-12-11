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

## Latest Observed Run Results
- **2026-12-11 (Phase 2):**
  - `npm run typecheck`: Passed (0 errors).
  - `npm run lint`: Passed (0 errors/warnings).
  - `npm run build`: Passed (Turbopack production build succeeded; routes `/`, `/_not-found`, `/analyze`, `/api/health`).
  - `npm run test`: Passed — `env.test.ts` (5/5) + `landing.test.tsx` (5/5) + `workload.test.tsx` (8/8) = **18/18 tests passed** in 3.78s (run with `BypassSandbox: true`).
  - `npm run test:e2e`: Passed — `health.spec.ts` (2/2) + `landing.spec.ts` (2/2) + `workload.spec.ts` (2/2) = **6/6 Playwright Chromium tests passed** in 18.1s (run with `BypassSandbox: true`).

## Planned Test Suites (Phases 1–9)
- **Phase 1:** Landing layout, navigation, CTA routing, accessibility basics, responsive E2E checks.
- **Phase 2–3:** Workload Zod validation, persistence, AI extraction schema validation, timeout/fallback behavior.
- **Phase 4–5:** Deterministic cost engine math, overlapping discount guards, quality-tier downgrade bounds.
- **Phase 6–8:** Dashboard chart rendering, lead capture validation, public shareable report access.
- **Phase 9:** Full regression, security boundary tests, CI/CD automated pipeline.
