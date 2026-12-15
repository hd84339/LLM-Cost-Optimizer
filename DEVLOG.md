# Development Log — TokenWise

Chronological developer log compiled strictly from verified repository Git history (`git log`), `BUILD_LOG.md`, and observed local/remote test runs. Items not tracked via an external stopwatch or not yet completed (such as live customer discovery interviews) are explicitly recorded as missing/outstanding rather than fabricated.

---

## 2026-12-11 — Initial Setup, Architecture, Landing Shell, Workload Input & AI Intake

- **Commits:**
  - `b74c08d` — `first commit`
  - `d8562cd` — `chore: initialize tokenwise phase 0 foundation and architecture`
  - `f85d681` — `feat: implement tokenwise phase 1 landing page and application shell`
  - `0c8eb9a` — `feat: implement multi-provider workload configuration and local persistence`
  - `a050ffb` — `feat: implement plain-english AI workload intake and review`
- **Hours Logged:** *Not recorded* (stopwatch tracking was not maintained).
- **What Was Built:**
  - Established Next.js App Router + strict TypeScript + Tailwind CSS + ESLint + Vitest + Playwright skeleton and `.env.example` public vs. server-only secret separation.
  - Built the landing page (`/`) and shared `AppShell` (`Navbar`, `Footer`, accessible FAQ accordion, explicit `Illustrative Sample Data` cards) plus the initial `/analyze` entry point.
  - Added multi-provider workload configuration (`openai`, `anthropic`, `google`, `mistral`, `deepseek`, `groq`), Zod cross-provider validation, and hydration-safe `localStorage` persistence (`tokenwise.workloads.v1` via `useSyncExternalStore`) with corruption recovery.
  - Implemented server-side plain-English AI workload extraction (`POST /api/ai/extract-workload`) with Zod validation, `explicit` / `inferred` / `missing` provenance review cards, per-IP rate limiting, timeout handling, `$5.00/day` UTC budget cap, and manual Phase 2 fallback.
- **Decisions & Genuine Issues Resolved:**
  - **Issue:** On Windows sandbox runs, Vitest walked parent directories above the workspace (`EPERM` on `C:\Users\hd843\package.json`) and OneDrive `.git/index.lock` failed sandboxed commits. Documented running Vitest and git operations outside the restricted sandbox in build logs.
  - **Decision:** Isolated `src/lib/cost-engine/` from React and prevented LLM extraction calls from calculating spend or recommending models.

---

## 2026-12-12 — Official Pricing Registry & Task Quality Tiers

- **Commit:**
  - `305d305` — `feat: implement verified pricing registry and task quality tiers`
- **Hours Logged:** *Not recorded*.
- **What Was Built:**
  - Audited 27 Phase 2 model entries against official provider documentation (`2026-12-11` snapshot) in `PRICING_SOURCES.md` and `MODEL_TIERS.md`.
  - Separated active priced models (19 self-serve models across all 6 providers) from `retired` (`gpt-4.1*`, `deepseek-chat`, `deepseek-reasoner`), `enterprise_only` (Groq Llama aliases), and `unverified` (`mistral-medium-latest`) entries with replacement hints.
  - Mapped task-specific quality tiers across all 6 workload categories (`chat`, `classification_extraction`, `summarization`, `code_generation`, `rag_qa`, `agentic_multistep`) with explicit `benchmark_backed`, `documented`, or `provisional` confidence metadata.
- **Decisions & Genuine Issues Resolved:**
  - Chose pricing accuracy over artificial 3-model-per-provider symmetry: missing cache or batch rates stay `null` / `supported: false` instead of guessing discounts, and retired models retain backward compatibility in saved local workloads while being excluded from new recommendations.

---

## 2026-12-15 — Cost Engine, Dashboard, Backend/Email, Shareable Reports, CI Fix & Docs

- **Commits:**
  - `bdda936` — `feat: implement deterministic cost optimization engine`
  - `82b2dee` — `feat: build results dashboard, database schema, lead capture, and email`
  - `66541cc` — `feat: add public shareable reports and dynamic open graph previews`
  - `9f42d45` — `test: add automated backend, dashboard, and e2e tests with CI workflow`
  - `90ba155` — `docs: complete submission documentation and deployment readiness`
  - `d56d529` — `fix: update default extraction model to active gpt-6-luna`
  - *(Final submission readiness commit on `2026-12-15`)* — Adds `DEVLOG.md`, updates `README.md` with live Vercel URL (`https://llm-cost-optimizer-ten.vercel.app/`), and repairs out-of-sync `package-lock.json` causing GitHub Actions `npm ci` failure.
- **Hours Logged:** *Not recorded*.
- **What Was Built:**
  - Built deterministic 6-step sequential optimization engine (`calculator.ts`) avoiding overlapping discounts across model downgrade, caching, batching (blocking invalid Groq batch+cache stacking), heuristic `30%` routing on non-batched traffic, and optional `20%` Meterline committed-capacity assumption toggle.
  - Built `/results` dashboard with Recharts lever charts, top-3 defensible model cards, contextual `>$1,000/mo` Meterline callout, `<$50/mo` honest assessment + price-drop alert form (`POST /api/alerts`), and post-results work-email lead capture (`POST /api/reports`) backed by Supabase PostgreSQL schema (`supabase/migrations/20261215000001_tokenwise_schema.sql` with RLS) + Resend email client + local `/tmp` fallback when DB secrets are absent.
  - Built privacy-stripped SSR shareable reports (`/report/[slug]`), dynamic `ImageResponse` Open Graph previews (`/report/[slug]/opengraph-image`), and invalid-slug `404` UI.
  - Verified live deployment at `https://llm-cost-optimizer-ten.vercel.app/`.
- **Genuine Bugs Discovered & Fixed:**
  1. **Recharts sizing & animation in tests/mobile:** Added `ResizeObserver` stub in `vitest.setup.ts`, set `isAnimationActive={false}` on bars, shortened X-axis labels, and shortened the Meterline badge so `375px` mobile cards do not overflow.
  2. **Deprecated AI intake default model (`d56d529`):** Live probe against `POST /api/ai/extract-workload` revealed OpenAI returned `404 model_not_found` for `gpt-4.1-nano` (`deprecated`), fixed to `gpt-6-luna` (live probe with user key also revealed `429 insufficient_quota` until OpenAI credits are added).
  3. **GitHub Actions CI `npm ci` failure (`90ba155` & `d56d529`):** GitHub Actions runs `49450942293` and `49478757692` failed at `Install dependencies` because `package-lock.json` (`d8562cd`) was out of sync on `ajv`/`fast-uri`/`json-schema-traverse`/`require-from-string` peer-optional resolution for `@hookform/resolvers` & `eslint`. Regenerating `package-lock.json` via `npm install` resolved `npm ci --dry-run` cleanly.
  4. **Local Playwright Windows binary issue:** Bundled `chrome-headless-shell.exe` hit `spawn UNKNOWN` on Windows; E2E suite runs cleanly via `PLAYWRIGHT_CHANNEL=msedge`.

---

## Outstanding / Uncompleted Requirements
1. **Customer Discovery Interviews (`CUSTOMER_CONVERSATIONS.md`):** 3 live user interviews remain unconducted (template and questions ready; none fabricated).
2. **External Production Credentials:** Live Supabase secret (`SUPABASE_SERVICE_ROLE_KEY`) + applying the SQL migration in project `lglghrsxmvutqtixuypy`, OpenAI billing credits on the configured API key, and verified custom sender domain in Resend are required outside code for full remote persistence/email/AI intake on all arbitrary emails.
3. **Commit Calendar Distribution:** Repository commits span **3 calendar days** (`2026-12-11`, `2026-12-12`, `2026-12-15`), recorded honestly without backdating.
