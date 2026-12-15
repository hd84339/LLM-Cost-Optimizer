# Test Ledger — TokenWise

This document records actual test suites, coverage scope, commands, and observed verification results across Phases 0–10. Zero tests were mocked past real business boundaries other than external third-party HTTP services (LLM provider APIs and Resend REST calls).

## Test Commands

- **Unit & Integration Tests (Vitest):** `npm run test`
- **End-to-End Tests (Playwright):** `npm run test:e2e` *(Note: on this Windows workstation where headless Chromium binary hit `spawn UNKNOWN`, tests execute via Edge channel using `PLAYWRIGHT_CHANNEL=msedge npx playwright test --workers=1`)*
- **Static Checks & Production Build:** `npm run lint`, `npm run typecheck`, `npm run build`

## Implemented Test Suites (`9` Vitest Files · `52` Tests, `5` Playwright Specs · `9` Tests)

### Unit & Server Integration Tests (`tests/unit/`)
1. `tests/unit/env.test.ts` (5 tests) — Env validation, public vs. server boundaries, `assertServerContext` browser guard.
2. `tests/unit/landing.test.tsx` (5 tests) — Landing page copy, `/analyze` CTA routing, illustrative sample labels, FAQ toggle, mobile drawer, and `/analyze` shell.
3. `tests/unit/workload.test.tsx` (8 tests) — 6-provider model coverage, Zod validation (`<0`/`>100`, provider/model mismatch), `localStorage` persistence round-trip, malformed storage recovery, workspace CRUD.
4. `tests/unit/ai-extraction.server.test.ts` (6 tests, Node) — Mocked LLM extraction (`explicit`/`inferred`/`missing`), unsupported model/number stripping, malformed JSON recovery, timeout/error mapping, `/api/ai/extract-workload` validation & rate limiting.
5. `tests/unit/ai-intake.test.tsx` (2 tests) — Review UI requiring missing fields, editable values before confirmation, manual Phase 2 fallback on extraction error.
6. `tests/unit/pricing-and-tiers.test.ts` (9 tests) — Exact model ID alignment, non-negative official USD/1M pricing, checked dates, missing cache/batch null preservation, retired/enterprise exclusion, all-6-task quality tiers, Phase 2 & 3 compatibility.
7. `tests/unit/cost-engine.test.ts` (11 tests) — Baseline input/output token math, task-constrained model downgrade, prompt caching (with minimum token threshold & cache write amortization), batch eligibility, Groq caching/batch mutual exclusion, DeepSeek unsupported batch, 30% routing heuristic, 20% Meterline assumption toggle, unpriced model isolation, and sequential **non-double-counting proof**.
8. `tests/unit/reports-and-alerts.server.test.ts` (4 tests, Node) — `POST /api/reports` server recomputation & creation, public lookup **PII stripping verification** (asserting zero email/company/role leakage), malformed/missing slug `null` rejection, invalid payload `400` & per-IP `429` rate limit enforcement on `/api/alerts`, and mocked Resend email delivery.
9. `tests/unit/results-dashboard.test.tsx` (2 tests, jsdom) — High-savings (`>$1,000`) Meterline banner & post-results email validation/report URL generation; honest low-savings (`<$50`) assessment & working price-drop alert signup.

### End-to-End Browser Tests (`tests/e2e/`)
1. `tests/e2e/health.spec.ts` (2 tests) — Root page rendering & `GET /api/health` (`200 OK`).
2. `tests/e2e/landing.spec.ts` (2 tests) — Desktop (`1440x900`) & mobile (`375x812`) zero overflow, FAQ disclosure, mobile nav, CTA navigation.
3. `tests/e2e/workload.spec.ts` (2 tests) — Creating, editing, reload persistence, selective removal, malformed `localStorage` recovery.
4. `tests/e2e/ai-intake.spec.ts` (2 tests) — Mocked plain-English intake -> missing field edit -> confirmation -> reload persistence, plus `503` manual fallback.
5. `tests/e2e/full-journey.spec.ts` (1 full-journey test) — `/analyze` configuration -> `/results` deterministic metrics & Recharts SVG breakdown -> private email/company lead capture -> `/report/[slug]` navigation -> asserting **zero email/company PII** in public DOM on desktop & mobile (`375x812`) -> invalid slug `/report/invalid_missing_slug_999999` HTTP `404` and custom Not-Found UI.

## Latest Observed Verification Results (`2026-12-15`)
- `npm run lint`: **Passed** (0 errors, 0 warnings).
- `npm run typecheck`: **Passed** (`tsc --noEmit`, 0 errors).
- `npm run test`: **Passed** — 9 test files, **52/52 tests passed** in `7.76s` (`BypassSandbox: true`).
- `npm run build`: **Passed** (`next build` Turbopack production build; verified static routes `/`, `/analyze`, `/results` and dynamic server routes `/report/[slug]`, `/report/[slug]/opengraph-image`, `/api/*`).
- `PLAYWRIGHT_CHANNEL=msedge npx playwright test --workers=1`: **Passed** — 5 test files, **9/9 Playwright Chromium tests passed** in `28.4s` (`BypassSandbox: true`), with updated desktop & mobile screenshots visually inspected.
