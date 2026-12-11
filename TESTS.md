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

## Latest Observed Run Results
- **2026-12-11 (Phase 1):**
  - `npm run typecheck`: Passed (0 errors).
  - `npm run lint`: Passed (0 errors/warnings).
  - `npm run build`: Passed (Turbopack production build succeeded; routes `/`, `/_not-found`, `/analyze`, `/api/health`).
  - `npm run test`: Passed — `tests/unit/env.test.ts` (5/5) + `tests/unit/landing.test.tsx` (5/5) = **10/10 tests passed** in 2.96s (run with `BypassSandbox: true` due to parent `C:\Users\hd843\package.json` sandbox read restriction).
  - `npm run test:e2e`: Passed — `tests/e2e/health.spec.ts` (2/2) + `tests/e2e/landing.spec.ts` (2/2) = **4/4 Playwright Chromium tests passed** in 11.0s (run with `BypassSandbox: true` for Playwright Chromium launch and local server binding).

## Planned Test Suites (Phases 1–9)
- **Phase 1:** Landing layout, navigation, CTA routing, accessibility basics, responsive E2E checks.
- **Phase 2–3:** Workload Zod validation, persistence, AI extraction schema validation, timeout/fallback behavior.
- **Phase 4–5:** Deterministic cost engine math, overlapping discount guards, quality-tier downgrade bounds.
- **Phase 6–8:** Dashboard chart rendering, lead capture validation, public shareable report access.
- **Phase 9:** Full regression, security boundary tests, CI/CD automated pipeline.
