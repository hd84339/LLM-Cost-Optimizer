# Build Log — TokenWise

Chronological record of engineering work, architectural decisions, and verification runs. Only observed work and actual command outputs are recorded here.

## 2026-12-11 — Phase 0: Project Foundation and Architecture

### Summary of Work
- Connected local repository to `https://github.com/hd84339/LLM-Cost-Optimizer.git` (`main` branch).
- Initialized Next.js App Router project (`package.json`, `tsconfig.json` with strict mode, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`).
- Installed core dependencies (`zod`, `react-hook-form`, `@hookform/resolvers`, `@supabase/supabase-js`, `recharts`, `lucide-react`) and testing stack (`vitest`, `@vitejs/plugin-react`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `@playwright/test`).
- Established foundational architecture under `src/` (`app/`, `lib/validation/`, `lib/security/`, `types/`) and `tests/` (`unit/`, `e2e/`).
- Created `.gitignore` and `.env.example` documenting public vs. server-only environment variables.
- Initialized all 13 required project documentation files with explicit phase markers and zero fabricated data.

### Key Architectural Decisions
1. **Strict Cost Engine Separation:** `src/lib/cost-engine/` (Phase 5) is isolated from React and Next.js runtime APIs so financial calculations remain pure and deterministic.
2. **Environment Validation & Guarding:** Added `src/lib/validation/env.ts` (Zod schemas) and `src/lib/security/env-guard.ts` to separate `NEXT_PUBLIC_*` variables from server-only secrets early.
3. **No Premature Empty Directories:** Deferred creating `cost-engine/`, `pricing/`, `recommendations/`, `db/`, and `components/` directories on disk until their dedicated phases while documenting their boundaries in `ARCHITECTURE.md`.

### Open Gap Flagged
- Original Meterline assignment reference file was not present in the workspace; evaluation rubric and submission format items are flagged as `[PENDING BRIEF]` in `ARCHITECTURE.md`.

### Verification
- `npm run typecheck` (`tsc --noEmit`): Passed (exit code 0).
- `npm run lint` (`eslint .`): Passed (exit code 0).
- `npm run test` (`vitest run`): 1 test file, 5/5 tests passed (`tests/unit/env.test.ts`), executed outside the sandbox restriction due to a parent-directory `C:\Users\hd843\package.json` read block inside the sandbox.
- `npm run build` (`next build`): Passed (exit code 0, Turbopack).
- Production server startup (`next start -p 3100 -H 127.0.0.1`): `GET /api/health` returned `200` (`{"status":"ok","service":"tokenwise",...}`); `GET /` returned `200` with expected `TokenWise` markup.
- Git check: `git status --short` verified `.gitignore` excludes `node_modules/`, `.next/`, `next-env.d.ts`, `tsconfig.tsbuildinfo`, and no real `.env` secrets exist.

## 2026-12-11 — Phase 1: TokenWise Product Design and Application Shell

### Summary of Work
- Reconciled `ARCHITECTURE.md` requirements checklist and directory tree against the Project Master Instructions and Phase 1 specification.
- Defined design system tokens in `src/app/globals.css` (deep navy canvas `#060b18`, elevated surfaces `#0b1224` / `#101a33`, restrained electric-blue accents, reduced-motion smooth scroll support) and added `src/lib/utils.ts` (`cn`).
- Built reusable shared shell primitives under `src/components/shared/`: `AppShell`, `Navbar` (with accessible mobile drawer & Escape handling), `Footer`, `Button` / `LinkButton`, `Card`, `SectionContainer`, `Badge`, `FormControls`, and `LoadingState`.
- Built modular landing page sections under `src/components/features/landing/`: `HeroSection`, `ProblemSection`, `HowItWorksSection`, `CapabilitiesSection`, `SampleReportPreview` (explicitly labeled as illustrative sample data), `ProvidersSection`, `SecuritySection`, and `FaqSection` (accessible accordion).
- Implemented `/analyze` (`src/app/analyze/page.tsx`) as an honest Phase 1 placeholder shell outlining planned Phase 2 manual intake and Phase 3 AI intake without fake calculations.
- Updated `LANDING_COPY.md`, `TESTS.md`, and `tests/unit/landing.test.tsx` + `tests/e2e/landing.spec.ts` + `tests/e2e/health.spec.ts`.

### Verification
- `npm run typecheck`: Passed (exit code 0).
- `npm run lint`: Passed (exit code 0).
- `npm run build`: Passed (exit code 0; routes `/`, `/_not-found`, `/analyze`, `/api/health`).
- `npm run test`: Passed — 2 test files, 10/10 unit tests passed (`tests/unit/env.test.ts`, `tests/unit/landing.test.tsx`).
- `npm run test:e2e`: Passed — 2 test files, 4/4 Playwright Chromium tests passed (`tests/e2e/health.spec.ts`, `tests/e2e/landing.spec.ts`) covering desktop (`1440x900`) and mobile (`375x812`) layouts, zero horizontal overflow, navigation/CTA routing, FAQ disclosure, and screenshot inspection.

## 2026-12-11 — Phase 2: Workload Input and Persistence

### Summary of Work
- Verified official model catalogs via web documentation across all 6 required provider categories (OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, Groq) and recorded verified model IDs, source URLs, and checked date (`2026-12-11`) in `MODEL_TIERS.md`.
- Implemented centralized provider/model registry (`src/lib/models/registry.ts`) and expanded shared domain types (`src/types/index.ts`) with zero pricing or recommendation logic.
- Implemented strict Zod validation (`src/lib/validation/workload.ts`) enforcing non-negative volumes, `0–100` percentage bounds, supported task types/quality tiers, stable unique workload IDs, and provider/model cross-field validation.
- Built decoupled localStorage persistence (`src/lib/persistence/workload-storage.ts`) with versioned envelopes and safe recovery from malformed/outdated JSON, paired with hydration-safe state management (`src/hooks/useWorkloadStore.ts` using `useSyncExternalStore` + per-workload draft preservation).
- Built multi-workload UI (`src/components/features/workload/WorkloadWorkspace.tsx`, `WorkloadSummaryList.tsx`, `WorkloadEditorForm.tsx`) wired into `/analyze` (`src/app/analyze/page.tsx`) using React Hook Form + `zodResolver` and plain-English helper copy.
- Updated `ARCHITECTURE.md`, `MODEL_TIERS.md`, `TESTS.md`, and added unit + E2E tests covering all 8 required Phase 2 validation, management, persistence, and corruption recovery scenarios.

### Verification
- `npm run typecheck`: Passed (exit code 0).
- `npm run lint`: Passed (exit code 0).
- `npm run build`: Passed (exit code 0).
- `npm run test`: Passed — 3 test files, 18/18 unit/component tests passed (`env.test.ts`, `landing.test.tsx`, `workload.test.tsx`).
- `npm run test:e2e`: Passed — 3 test files, 6/6 Playwright Chromium tests passed (`health.spec.ts`, `landing.spec.ts`, `workload.spec.ts`) including reload persistence, malformed JSON recovery, and desktop/mobile layout screenshots.

## 2026-12-11 — Phase 3: Plain-English AI Intake

### Summary of Work
- Added strict server-side AI extraction client (`src/lib/ai/llm-client.ts`) supporting `openai`, `anthropic`, and `google` REST APIs via native `fetch` with `AbortSignal.timeout` (zero extra AI SDK dependencies).
- Implemented extraction prompt (`src/lib/ai/extraction-prompt.ts`) grounded dynamically in the Phase 2 provider/model registry (`src/lib/models/registry.ts`) and documented in `PROMPTS.md`.
- Implemented two-stage validation (`src/lib/validation/ai-intake.ts`, `src/lib/ai/extract-workloads.ts`): Zod validation of raw LLM JSON (`rawLlmExtractionPayloadSchema`) followed by deterministic normalization preserving `explicit` / `inferred` / `missing` provenance and flagging unsupported providers/models or invalid numbers for manual review.
- Added server-side guardrails (`src/lib/security/ai-guardrails.ts`) and route handler (`src/app/api/ai/extract-workload/route.ts`) enforcing input length (`10–4,000` chars), fixed-window IP rate limiting, UTC daily USD spending budget, and sanitized error logging.
- Built Plain-English AI Intake & Candidate Review UI (`src/components/features/workload/AiWorkloadIntake.tsx`, `AiCandidateReviewCard.tsx`) integrated into `WorkloadWorkspace` and connected to Phase 2's `useWorkloadStore.addConfiguredWorkload` so confirmed entries persist to `localStorage` and manual workload entry remains independently usable on AI failure.
- Updated `.env.example`, `src/lib/validation/env.ts`, `ARCHITECTURE.md`, `PROMPTS.md`, and `TESTS.md`.

### Verification
- `npm run typecheck`: Passed (exit code 0).
- `npm run lint`: Passed (exit code 0).
- `npm run build`: Passed (exit code 0; routes `/`, `/_not-found`, `/analyze`, `/api/ai/extract-workload`, `/api/health`).
- `npm run test`: Passed — 5 test files, 26/26 unit & component tests passed (`env.test.ts`, `landing.test.tsx`, `workload.test.tsx`, `ai-extraction.server.test.ts`, `ai-intake.test.tsx`).
- `npm run test:e2e`: Passed — 4 test files, 8/8 Playwright Chromium tests passed (`health.spec.ts`, `landing.spec.ts`, `workload.spec.ts`, `ai-intake.spec.ts`) including mocked extraction, missing-field review & edit, confirmed persistence across reload, error fallback to Phase 2 manual mode, and desktop/mobile screenshots.

## 2026-12-11 — Phase 4: Pricing Registry and Model Quality Tiers

### Summary of Work
- Audited all 27 Phase 2 model IDs against official provider pricing pages (`openai.com/api/pricing/`, `platform.claude.com/docs/en/about-claude/pricing`, `ai.google.dev/gemini-api/docs/pricing`, `mistral.ai/pricing`, `api-docs.deepseek.com/`, `groq.com/pricing`, `console.groq.com/docs/prompt-caching`) on `2026-12-11`.
- Updated `src/types/index.ts` and `src/lib/models/registry.ts` with `availabilityStatus` (`available` | `retired` | `enterprise_only` | `unverified`) and `replacementModelId` compatibility links while preserving Phase 2 saved workload compatibility and adding `getSelectableModelsForProvider`.
- Updated `WorkloadEditorForm.tsx`, `AiCandidateReviewCard.tsx`, `extraction-prompt.ts`, and `ai-intake.ts` so retired models are excluded from new selection and flagged with replacement recommendations in AI extraction.
- Implemented typed official pricing registry (`src/lib/pricing/registry.ts`) separating standard token pricing, prompt caching rules, and batch pricing metadata without inventing missing rates or stacking assumptions.
- Implemented task-specific model quality tier profiles (`src/lib/recommendations/quality-tiers.ts`) across all 6 task types (`chat`, `classification_extraction`, `summarization`, `code_generation`, `rag_qa`, `agentic_multistep`) with confidence tags (`benchmark_backed` | `documented` | `provisional`), evidence summaries, and limitations.
- Updated `PRICING_SOURCES.md`, `MODEL_TIERS.md`, `ARCHITECTURE.md`, `TESTS.md`, and `playwright.config.ts` (optional `PLAYWRIGHT_CHANNEL`).

### Verification
- `npm run typecheck`: Passed (exit code 0).
- `npm run lint`: Passed (exit code 0).
- `npm run build`: Passed (exit code 0).
- `npm run test`: Passed — 6 test files, 35/35 unit & component tests passed (including 9 new tests in `tests/unit/pricing-and-tiers.test.ts`).
- `npm run test:e2e`: Passed — 4 test files, 8/8 Playwright Chromium tests passed sequentially (`--workers=1`).


## 2026-12-15 — Phases 5–10: Cost Engine, Results Dashboard, Backend/Email, Public Reports, Testing & Docs

> *Note on hours tracked:* Individual session durations across resumed phases were not logged on an external stopwatch and are omitted rather than fabricated.

### Summary of Work Shipped
- **Phase 5 (`src/lib/cost-engine/types.ts`, `src/lib/cost-engine/calculator.ts`):** Implemented the pure deterministic 6-step cost optimization engine (baseline -> task-eligible model downgrade -> prompt caching -> batch processing respecting non-stacking rules -> heuristic 30% routing -> optional 20% Meterline assumption toggle) and top-3 defensible candidate comparisons. Committed as `bdda936`.
- **Phase 6 (`src/components/features/results/*`, `src/app/results/page.tsx`, `src/components/features/workload/WorkloadWorkspace.tsx`):** Built the results metrics grid, Recharts lever breakdown & baseline-vs-optimized charts (`isAnimationActive={false}` with responsive axis labels), per-workload breakdown cards, contextual Meterline (`>$1,000`) & honest low-savings (`<$50` + alert signup) banners, post-results lead capture form, and wired `/analyze` -> `/results` navigation.
- **Phase 7 (`supabase/migrations/20261215000001_tokenwise_schema.sql`, `src/lib/validation/lead.ts`, `src/lib/db/reports-repository.ts`, `src/lib/email/resend-client.ts`, `src/app/api/reports/route.ts`, `src/app/api/alerts/route.ts`):** Created PostgreSQL schema with RLS enabled, server-side deterministic recomputation on report save, zero-PII public lookup, IP rate limiting, Resend transactional email client with safe unconfigured status, and local ephemeral store fallback when DB keys are absent.
- **Phase 8 (`src/components/features/report/PublicReportView.tsx`, `src/app/report/[slug]/page.tsx`, `src/app/report/[slug]/opengraph-image.tsx`, `src/app/report/[slug]/not-found.tsx`):** Implemented SSR shareable public reports, SEO Open Graph & Twitter metadata, dynamic PNG social preview image generation (`ImageResponse`), and clean 404 handling.
- **Phase 9 (`.github/workflows/ci.yml`, `next.config.ts`, `src/app/layout.tsx`, `tests/unit/reports-and-alerts.server.test.ts`, `tests/unit/results-dashboard.test.tsx`, `tests/e2e/full-journey.spec.ts`):** Added HTTP security headers (`nosniff`, `DENY`, `Referrer-Policy`, `Permissions-Policy`), `metadataBase`, GitHub Actions CI pipeline on `main`, backend privacy/rate-limit/Resend unit tests, Recharts/lead-capture component tests, and full-journey Playwright E2E test.
- **Phase 10 (`README.md`, `ARCHITECTURE.md`, `TESTS.md`, `RETRO.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `CUSTOMER_CONVERSATIONS.md`, `LANDING_COPY.md`, `METRICS.md`, `ProvidersSection.tsx`, `docs/screenshots/*`):** Updated landing provider cards to match the verified 6-provider registry, captured actual screenshots into `docs/screenshots/`, and completed all engineering and GTM documentation honestly.

### Lessons & Blockers Resolved
- **Hydration & Recharts in tests:** Added `ResizeObserver` stub in `vitest.setup.ts` and `isAnimationActive={false}` + concise mobile X-axis labels on `OptimizationBreakdownChart` after inspecting desktop/mobile Playwright screenshots.
- **External environment boundaries:** No Supabase, Resend, LLM API, or Vercel credentials exist in this local workspace (`vercel` CLI unavailable), and 3 live customer discovery interviews (`CUSTOMER_CONVERSATIONS.md`) remain outstanding human actions; both are documented explicitly without fabricated values or live URLs.

### Verification (Run After Latest Code Edits)
- `npm run lint`: Passed (0 errors, 0 warnings).
- `npm run typecheck`: Passed (0 errors).
- `npm run build`: Passed (Turbopack production build across all static & dynamic App Router routes).
- `npm run test`: Passed — 9 test files, **52/52 tests passed** (`BypassSandbox: true`).
- `PLAYWRIGHT_CHANNEL=msedge npx playwright test --workers=1`: Passed — 5 specs, **9/9 Playwright Chromium tests passed** in `28.4s`, with updated desktop & mobile screenshots inspected via `read_file`.


## 2026-12-15 (Follow-up) — Live Vercel Verification, DEVLOG.md & GitHub CI Lockfile Fix

- **Created `DEVLOG.md`:** Added the missing 14th required root Markdown log aligned strictly with Git commits (`2026-12-11`, `2026-12-12`, `2026-12-15`) and `BUILD_LOG.md`.
- **Fixed Default AI Extraction Model (`d56d529`):** Replaced deprecated `gpt-4.1-nano` default in `src/lib/validation/env.ts`, `.env.example`, and `README.md` with `gpt-6-luna` after live API probing returned `404 model_not_found`.
- **Fixed GitHub Actions CI Failure:** Diagnosed failed workflow runs (`49450942293`, `49478757692`) failing at `Install dependencies` (`npm ci`) due to `package-lock.json` (`d8562cd`) mismatch on `ajv`/`fast-uri`/`json-schema-traverse`/`require-from-string` resolution. Regenerated `package-lock.json` via `npm install` and verified `npm ci --dry-run` exits cleanly (`0`).
- **Updated `README.md`:** Recorded the verified live Vercel URL (`https://llm-cost-optimizer-ten.vercel.app/`) and linked `DEVLOG.md`.
