# Architecture & Requirements — TokenWise

## 1. Requirement Checklist (Reconciled Audit)

> **Source Basis:** Compiled from the TokenWise Project Master Instructions and Meterline assignment requirements. All engineering and product capabilities implemented inside the codebase are verified below; external human interviews (`CUSTOMER_CONVERSATIONS.md`), third-party production credentials, and remote deployment actions requiring external account login are explicitly tracked as open manual steps rather than fabricated.

### Mandatory Product Features
- [x] Multi-provider LLM workload configuration *(Phase 2 — 6 verified providers, React Hook Form + Zod + localStorage persistence)*
- [x] Plain-English workload extraction using a server-side LLM with manual fallback *(Phase 3 — `POST /api/ai/extract-workload`, provenance-aware review UI, Zod validation)*
- [x] Provider pricing registry and documented quality tiers (`PRICING_SOURCES.md`, `MODEL_TIERS.md`) *(Phase 4 — typed pricing registry, caching/batch metadata, task-specific quality profiles)*
- [x] Deterministic cost calculation engine *(Phase 5 — `src/lib/cost-engine/calculator.ts`, completely UI-independent)*
- [x] Model downgrade recommendations based on documented quality tiers *(Phase 4–5 — top-3 candidate comparisons constrained by task tier & quality requirement)*
- [x] Prompt caching and batch pricing optimization *(Phase 5 — honors provider minimum cache tokens, write/read rates, and non-stacking rules)*
- [x] Intelligent model routing modeling *(Phase 5 — documented 30% easy-traffic heuristic split on non-batched traffic)*
- [x] Committed-capacity discount modeling *(Phase 5 — optional flat 20% Meterline assumption toggle clearly labeled as assignment assumption)*
- [x] Detailed optimization results dashboard with Recharts *(Phase 6 — `/results`, KPI grid, lever breakdown chart, per-workload comparison cards, Meterline & low-savings triggers)*
- [x] Email-based lead capture, PostgreSQL schema, & Resend transactional email *(Phase 7 — `POST /api/reports`, `POST /api/alerts`, `supabase/migrations/20261215000001_tokenwise_schema.sql`, safe unconfigured fallback)*
- [x] Public shareable reports & dynamic social previews *(Phase 8 — `/report/[slug]`, dynamic `ImageResponse` Open Graph image, zero-PII serialization, custom 404)*

### Technical & Engineering Requirements
- [x] Next.js App Router with `src/` directory and `@/*` import alias *(Phase 0)*
- [x] Strict TypeScript (`"strict": true`) with zero `any` *(Phase 0–10)*
- [x] Tailwind CSS + ESLint configured *(Phase 0)*
- [x] Zod, React Hook Form, `@hookform/resolvers`, `@supabase/supabase-js`, Recharts, Lucide React *(Phase 0–6)*
- [x] Vitest, Testing Library, and Playwright configured *(Phase 0–9)*
- [x] `.env.example` separating public (`NEXT_PUBLIC_*`) and server-only credentials *(Phase 0–7)*
- [x] Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`), Supabase RLS, per-IP rate limiting, `$5.00/day` LLM budget cap *(Phases 3, 7, 9)*
- [x] GitHub Actions CI/CD workflow (`.github/workflows/ci.yml`) running lint, typecheck, unit tests, and production build on `main` *(Phase 9)*

### Remaining External / Real-World Items
- [ ] Three live customer discovery interviews (`CUSTOMER_CONVERSATIONS.md` — structured template ready; real calls not fabricated)
- [ ] Production secrets configuration (`.env` / Vercel Dashboard: Supabase, Resend, LLM provider key) & remote Vercel URL verification
- [ ] Multi-day commit calendar spread depends on actual repository commit timestamps (never backdated)

---

## 2. System Diagram

```mermaid
flowchart LR
    User["User Browser (/ /analyze /results)"]
    Manual["Manual Form + RHF + Zod"]
    LS[("localStorage\ntokenwise.workloads.v1")]
    AIAPI["POST /api/ai/extract-workload\n(Rate limit + $5/day cap)"]
    LLM["External LLM API\n(OpenAI / Anthropic / Gemini)"]
    Engine["Deterministic Cost Engine\nsrc/lib/cost-engine/calculator.ts"]
    Registry["Verified Pricing & Task Tiers\nsrc/lib/pricing + src/lib/recommendations"]
    ReportAPI["POST /api/reports & /api/alerts\n(Server-side recomputation)"]
    Repo["Reports Repository\nSupabase PostgreSQL or /tmp fallback"]
    Resend["Resend Email API\n(Confirmation + public URL)"]
    Public["Public SSR Report\n/report/[slug] + /opengraph-image"]

    User --> Manual --> LS
    User --> AIAPI --> LLM
    LLM -->|"Raw JSON + Zod normalization"| User
    LS --> Engine
    Registry --> Engine
    Engine --> User
    User -->|"Post-results Lead Capture"| ReportAPI
    ReportAPI -->|"Recomputes totals"| Engine
    ReportAPI --> Repo
    ReportAPI --> Resend
    Repo -->|"Zero-PII snapshot only"| Public
```

---

## 3. Repository Structure & Dependency Rules

```text
src/
├── app/
│   ├── api/
│   │   ├── ai/extract-workload/route.ts   # Phase 3 AI intake endpoint
│   │   ├── alerts/route.ts                # Phase 7 price-drop alert endpoint
│   │   ├── health/route.ts                # Health probe
│   │   └── reports/route.ts               # Phase 7 report persistence & Resend trigger
│   ├── analyze/page.tsx                   # Manual + AI workload workspace
│   ├── results/page.tsx                   # Optimization dashboard
│   ├── report/[slug]/
│   │   ├── page.tsx                       # SSR public report + OG/Twitter metadata
│   │   ├── opengraph-image.tsx            # Dynamic PNG social card (ImageResponse)
│   │   └── not-found.tsx                  # Invalid/missing slug 404 UI
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── shared/                            # Design system shell, buttons, cards, inputs
│   └── features/
│       ├── landing/                       # Landing page sections
│       ├── workload/                      # Manual editor, list, AI intake & review cards
│       ├── results/                       # KPI grid, Recharts breakdown, lead & alert forms
│       └── report/                        # PublicReportView (non-PII table + breakdowns)
├── hooks/
│   └── useWorkloadStore.ts                # Hydration-safe localStorage hook
├── lib/
│   ├── ai/                                # Prompt builder, multi-provider REST client, extractor
│   ├── cost-engine/                       # Pure deterministic 6-step cost & savings engine
│   ├── db/                                # Supabase Postgres client & safe ephemeral fallback
│   ├── email/                             # Server-only Resend transactional email client
│   ├── models/registry.ts                 # Verified 6-provider catalog + lifecycle status
│   ├── persistence/workload-storage.ts    # Versioned localStorage serialization & recovery
│   ├── pricing/registry.ts                # Verified official token, cache & batch rates
│   ├── recommendations/quality-tiers.ts   # Task-specific quality tier profiles
│   ├── security/                          # env-guard & ai-guardrails (rate limit + $5/day cap)
│   └── validation/                        # Zod schemas (env, workload, ai-intake, lead)
└── types/index.ts                         # Pure domain TypeScript contracts
```

### Stack Justification
- **Next.js App Router + TypeScript strict mode:** Keeps UI interactive on `/analyze` and `/results` while keeping secrets, LLM intake, PostgreSQL writes, Resend email, and dynamic OG image generation cleanly in server routes and SSR Server Components (`/report/[slug]`).
- **Zod + React Hook Form:** One schema library validates client form fields, `localStorage` recovery envelopes, LLM extraction payloads, API bodies, and server environment variables without duplication.
- **Supabase PostgreSQL + RLS:** Normalized relational tables (`reports`, `workload_lines`, `leads`, `price_drop_alerts`) isolate PII inside `leads`/`price_drop_alerts` while querying only report summaries for public routes.
- **Recharts + Tailwind CSS:** Lightweight, declarative React SVG charts aligned directly with the dark navy TokenWise design system.

---

## 4. Complete Data Flow (Natural-Language Input to Public Report)

1. **Intake (`/analyze`):** Users either write a natural-language prompt (`POST /api/ai/extract-workload`) or configure fields directly in `WorkloadEditorForm`. AI responses are Zod-validated, normalized against `MODEL_CATALOG` preserving `explicit` / `inferred` / `missing` status, and held for explicit human confirmation before calling `addConfiguredWorkload()`. All confirmed workloads persist in `localStorage` (`tokenwise.workloads.v1`).
2. **Deterministic Optimization Engine (`/results`):** `calculatePortfolioOptimization()` processes each workload sequentially so levers never double-count:
   - Step 1: Establish exact monthly baseline (`requests * tokens / 1M * verified rate`).
   - Step 2: Pick the lowest-cost active model eligible for `taskType` and `qualityRequirement` (`must_stay_frontier` | `good_enough` | `cheapest_that_works`).
   - Step 3: Apply prompt caching savings strictly to remaining spend using exact cache read/write rates and minimum cacheable token thresholds.
   - Step 4: Apply batch pricing strictly to the remaining non-cached spend (respecting providers like Groq where batch & caching do not stack, and DeepSeek where Batch API is unsupported).
   - Step 5: Apply heuristic 30% easy-traffic routing only to the remaining non-batched traffic when a cheaper verified model qualifies.
   - Step 6: Optionally apply the clearly labeled assumed 20% Meterline committed-capacity tier on remaining eligible spend.
3. **Persistence & Lead Capture (`POST /api/reports`):** Submitting work email posts validated lead info + workloads to `/api/reports`. **The server re-runs `calculatePortfolioOptimization()`** instead of trusting client numbers, generates a cryptographically random `publicSlug`, stores `reports`, `workload_lines`, and `leads` in Supabase (or `os.tmpdir()` fallback when unconfigured), and sends a confirmation email via Resend.
4. **Public Share & Social Preview (`/report/[slug]`):** Server component reads only `reports` / `workload_lines` summary payloads via `getPublicReportBySlug()`, omitting all email, company, role, and spend-band fields. Next.js `opengraph-image.tsx` renders dynamic PNG preview cards with spend and savings KPIs only.

---

## 5. Security Boundaries & LLM Cost Controls

- **Server/Client Key Separation:** `assertServerContext()` throws if client code touches server config; `SUPABASE_SERVICE_ROLE_KEY`, `LLM_API_KEY`, and `RESEND_API_KEY` exist solely on the server.
- **AI Spending Cap & Rate Limiting (`src/lib/security/ai-guardrails.ts`):**
  - Max input length clamped (`LLM_MAX_INPUT_CHARS=4000`) and provider timeout enforced via `AbortSignal.timeout(15000)`.
  - Fixed-window IP rate limit (`RATE_LIMIT_MAX_REQUESTS=10` per `RATE_LIMIT_WINDOW_SECONDS=60`) returns HTTP `429` with `Retry-After`.
  - Daily UTC USD budget cap (`LLM_DAILY_BUDGET_USD=5.00`, conservative `$0.005`/call reservation) returns HTTP `429` (`DAILY_BUDGET_EXCEEDED`) once exhausted, cleanly surfacing a notice so users continue via Phase 2 manual workload entry.
- **Public Report Privacy & RLS:** Database migration enables Row-Level Security (`RLS`) with zero public `anon` read policies on `leads`, `reports`, or `price_drop_alerts`. Server routes exclusively mediate persistence and strip all PII before returning `PublicReportData`.

---

## 6. Scaling to 10,000 Reports per Day

10,000 reports/day (~0.12 RPS average, ~2–5 RPS burst) scales cleanly with three targeted upgrades over the current architecture:
1. **Distributed Rate Limiting & Daily Budget Ledger:** Swap the in-memory `Map` in `ai-guardrails.ts` for Upstash Redis atomic `INCR`/`EXPIRE` counters (slots already reserved in `.env.example`: `RATE_LIMIT_REDIS_URL`, `RATE_LIMIT_REDIS_TOKEN`) so serverless Vercel Edge/Node instances share exact limits and never exceed the `$5/day` LLM cap across cold starts.
2. **Database Read Pooling & Caching:** Route Supabase connections through Supavisor transaction pooling and add short `Cache-Control` headers (`s-maxage=3600, stale-while-revalidate`) on immutable `/report/[slug]` pages and `/report/[slug]/opengraph-image` responses so viral social links hit CDN edge caches instead of Postgres.
3. **Async Email Queue:** Move Resend confirmation dispatch behind a lightweight background queue / retryable webhook (e.g., QStash or Vercel Fluid Compute background tasks) so transient email API latency never slows `/api/reports` `201` responses.
