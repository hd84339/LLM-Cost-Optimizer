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

## Latest Observed Run Results
- **2026-12-11 (Phase 0):**
  - `npm run typecheck`: Passed (0 errors).
  - `npm run lint`: Passed (0 errors/warnings).
  - `npm run test`: Passed — `tests/unit/env.test.ts` (5/5 tests passed in 1.56s; run with `BypassSandbox: true` because Vitest's module resolver probed parent `C:\Users\hd843\package.json` outside the workspace sandbox).
  - `npm run build`: Passed (Turbopack production build succeeded; routes `/`, `/_not-found`, `/api/health`).
  - Server startup check (`next start` on `127.0.0.1:3100`): `GET /api/health` returned `200`, `GET /` returned `200`.
  - `npm run test:e2e`: Not executed yet in Phase 0 (Chromium browser installation / live E2E run scheduled with Phase 1 UI verification).

## Planned Test Suites (Phases 1–9)
- **Phase 1:** Landing layout, navigation, CTA routing, accessibility basics, responsive E2E checks.
- **Phase 2–3:** Workload Zod validation, persistence, AI extraction schema validation, timeout/fallback behavior.
- **Phase 4–5:** Deterministic cost engine math, overlapping discount guards, quality-tier downgrade bounds.
- **Phase 6–8:** Dashboard chart rendering, lead capture validation, public shareable report access.
- **Phase 9:** Full regression, security boundary tests, CI/CD automated pipeline.
