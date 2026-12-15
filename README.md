# TokenWise — LLM Cost Optimization SaaS (Meterline)

> **Optimize your AI spend. Keep your intelligence.**

TokenWise is a deterministic LLM cost intelligence and optimization web application built for **Meterline**. It helps engineering teams quantify API expenditure across six foundation model providers and model safe, non-overlapping cost reductions without guessing model prices or sacrificing required output quality.

---

## Live Deployment & Demo Status

- **Live Deployed URL:** *Not yet deployed remotely.* Vercel CLI (`vercel`) and external production credentials (`.env.local` for Supabase, Resend, and LLM extraction) are not configured in this workspace. Full manual deployment instructions are provided below.
- **Demo Video Link:** *Not recorded yet.*

---

## Target Users

- **AI Startup Founders & CTOs** confronting API bill growth faster than ARR.
- **Software & AI Engineering Leads** choosing model tiers, caching, and batch architectures.
- **Technical Product Managers** balancing latency tolerance, quality tiers, and FinOps margins.

---

## Key Capabilities

1. **Multi-Provider Workload Configuration (`/analyze`):** Configure unlimited production workload lines across **OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq (Hosted Open-Weight)** with React Hook Form, Zod cross-provider validation, and hydration-safe `localStorage` persistence.
2. **Plain-English AI Workload Intake (`POST /api/ai/extract-workload`):** Describe traffic in natural language; a server-side LLM extracts fields strictly into a Zod schema preserving `explicit`, `inferred`, and `missing` provenance for human review before saving. Falls back cleanly to manual mode on API error, rate limit, or daily budget cap.
3. **Verified Official Pricing Registry & Task Quality Tiers:** 19 active self-serve priced models backed by official `2026-12-11` provider pricing docs (`PRICING_SOURCES.md`) and task-specific quality profiles (`MODEL_TIERS.md`) across all 6 task types (`chat`, `classification_extraction`, `summarization`, `code_generation`, `rag_qa`, `agentic_multistep`), plus retired/enterprise-only lifecycle handling.
4. **Deterministic 6-Step Optimization Engine (`src/lib/cost-engine/`):** Completely isolated from UI and LLM calls; computes baseline spend, task-tier-constrained model downgrades, prompt caching (respecting provider token minimums & read/write prices), async batch discounts (blocking invalid stacking such as Groq batch+caching), heuristic 30% easy-traffic routing, and an optional clearly-labeled assumed 20% Meterline committed tier without double-counting.
5. **Interactive Results Dashboard (`/results`):** KPI metrics, Recharts lever and baseline-vs-optimized charts, top-3 defensible model alternatives per workload, contextual Meterline conversion banner (`>$1,000/mo` savings), and honest low-savings (`<$50/mo`) price-drop alert subscription (`POST /api/alerts`).
6. **Lead Capture, Transactional Email & Public Shareable Reports (`/report/[slug]`):** Work-email capture (`POST /api/reports`) recomputes optimization math server-side, stores reports/leads in Supabase PostgreSQL (or a safe local ephemeral fallback when unconfigured), optionally emails links via Resend, and generates non-PII public reports with dynamic PNG Open Graph cards (`/report/[slug]/opengraph-image`).

---

## Screenshots

### 1. Landing Page (`/` — Desktop)
![TokenWise Landing Page](docs/screenshots/landing-desktop.png)

### 2. Workload Workspace & AI Intake (`/analyze` — Desktop)
![TokenWise Workload Analysis Workspace](docs/screenshots/analyze-desktop.png)

### 3. Deterministic Optimization Results (`/results` — Desktop)
![TokenWise Optimization Results Dashboard](docs/screenshots/results-desktop.png)

### 4. Privacy-Protected Public Report (`/report/[slug]` — Desktop)
![TokenWise Public Shareable Report](docs/screenshots/public-report-desktop.png)

---

## Installation & Quickstart

### Prerequisites
- Node.js `20+` (CI uses Node `22`) and `npm`

### Local Development
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy the environment template:
   ```bash
   cp .env.example .env.local
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000).

> Note: The application runs cleanly out of the box even before filling `.env.local` credentials: manual workload input, deterministic cost engine calculations, `/results`, local ephemeral `/report/[slug]` sharing, and price-drop alert testing work immediately without live external keys.

### Available Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production Next.js App Router bundle |
| `npm run start` | Serve built production bundle |
| `npm run lint` | Run ESLint across the repository |
| `npm run typecheck` | Run strict TypeScript check (`tsc --noEmit`) |
| `npm run test` | Run Vitest unit & integration suite (`52` tests across `9` files) |
| `npm run test:e2e` | Run Playwright end-to-end suite (`9` tests across `5` specs) |

---

## Environment Variables (`.env.example`)

| Variable | Visibility | Required in Prod? | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | Public | Yes | Canonical URL used for metadata, OG cards, and report email links |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Yes | Supabase publishable anon key (safe for browser context) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-Only** | Yes | Server-side DB access bypassing RLS strictly inside Next.js API routes |
| `LLM_PROVIDER` | **Server-Only** | Optional (`openai`) | Extraction provider: `openai` \| `anthropic` \| `google` |
| `LLM_API_KEY` | **Server-Only** | For AI intake | API key for plain-English extraction (never logged or sent to browser) |
| `LLM_EXTRACTION_MODEL` | **Server-Only** | Optional (`gpt-4.1-nano`) | Model ID used for server-side JSON extraction |
| `LLM_BASE_URL` | **Server-Only** | Optional | Custom OpenAI-compatible API endpoint override |
| `LLM_DAILY_BUDGET_USD` | **Server-Only** | Optional (`5.00`) | Daily UTC USD cap enforced on extraction route |
| `LLM_REQUEST_TIMEOUT_MS` | **Server-Only** | Optional (`15000`) | `AbortSignal` upstream request timeout |
| `LLM_MAX_INPUT_CHARS` | **Server-Only** | Optional (`4000`) | Maximum character count accepted from natural-language input |
| `RESEND_API_KEY` | **Server-Only** | For email delivery | Resend API key for report confirmation emails |
| `RESEND_FROM_EMAIL` | **Server-Only** | For email delivery | Verified sender header (e.g., `TokenWise <reports@yourdomain.com>`) |
| `RATE_LIMIT_WINDOW_SECONDS` | **Server-Only** | Optional (`60`) | Sliding/fixed rate-limit window duration |
| `RATE_LIMIT_MAX_REQUESTS` | **Server-Only** | Optional (`10`) | Maximum requests per IP per window |
| `RATE_LIMIT_REDIS_URL` / `TOKEN` | **Server-Only** | Scale upgrade | Optional distributed Redis store for multi-instance limits |

---

## Production Deployment Instructions (Supabase + Resend + Vercel)

1. **Apply Supabase Schema:**
   Open your Supabase SQL Editor (or run Supabase CLI) and execute [`supabase/migrations/20261215000001_tokenwise_schema.sql`](supabase/migrations/20261215000001_tokenwise_schema.sql). Verify that `reports`, `workload_lines`, `leads`, and `price_drop_alerts` exist with Row-Level Security (`RLS`) enabled.
2. **Configure Resend Domain:**
   Verify your sending domain in Resend, create an API key, and set `RESEND_API_KEY` + `RESEND_FROM_EMAIL`.
3. **Deploy to Vercel:**
   - Import `https://github.com/hd84339/LLM-Cost-Optimizer` into Vercel (Framework Preset: **Next.js**).
   - Add all Public and **Server-Only** environment variables in Vercel Project Settings (`Production` & `Preview`), setting `NEXT_PUBLIC_APP_URL` to your `https://...vercel.app` or custom domain.
   - Trigger deployment; Vercel runs `npm run build` automatically.
4. **Verify Post-Deploy Smoke Checks:**
   - Check `GET /api/health` returns `200 OK`.
   - Submit an audit on `/analyze` -> `/results`, generate a report, open `/report/[slug]`, and verify your confirmation email + zero PII exposure.

---

## Five Meaningful Engineering & Product Trade-Offs

1. **Deterministic Registry Math vs. LLM-Generated Estimates:** Using an LLM solely for plain-English parameter extraction (`explicit`/`inferred`/`missing` provenance) while forcing all pricing and model ranking through pure TypeScript functions sacrifices some conversational flexibility for complete auditability and zero hallucinated savings.
2. **Sequential Remaining-Spend Compounding vs. Naive Additive Percentages:** Applying levers strictly in order (`downgrade -> caching -> batch -> routing -> committed capacity`) against remaining unoptimized spend guarantees total savings never exceed 100%, even though individual lever bars sum smaller than raw standalone numbers.
3. **Server-Side Report Recomputation vs. Trusting Client Summaries:** `POST /api/reports` intentionally discards client-calculated totals and re-runs `calculatePortfolioOptimization()` server-side from validated workload inputs, eliminating forged public report numbers at a tiny CPU cost.
4. **In-Memory Guardrails & Ephemeral Fallback vs. Hard Infra Dependencies:** Implementing in-process IP rate limiting, a `$5/day` UTC cap, and `/tmp` fallback persistence when Supabase/Resend credentials are omitted keeps local development and Playwright CI fast and self-contained, trading multi-region shared rate limits until Upstash Redis env vars are wired.
5. **Explicit Unverified / Retired Exclusions vs. Forced Model Parity:** Instead of inventory-stuffing retired (`gpt-4.1*`, `deepseek-chat`) or contact-sales (`llama-3.3-70b-versatile` on Groq) rows with guessed prices, TokenWise disables them from recommendations (`pricingAvailable: false`) and marks unbenchmarked placements `provisional` — choosing pricing accuracy over model-count breadth.

---

## Repository Documentation Index

- **Engineering:** [ARCHITECTURE.md](./ARCHITECTURE.md) · [BUILD_LOG.md](./BUILD_LOG.md) · [RETRO.md](./RETRO.md) · [TESTS.md](./TESTS.md) · [PRICING_SOURCES.md](./PRICING_SOURCES.md) · [MODEL_TIERS.md](./MODEL_TIERS.md) · [PROMPTS.md](./PROMPTS.md) · [.github/workflows/ci.yml](./.github/workflows/ci.yml)
- **Entrepreneurial & GTM:** [GTM.md](./GTM.md) · [UNIT_ECONOMICS.md](./UNIT_ECONOMICS.md) · [CUSTOMER_CONVERSATIONS.md](./CUSTOMER_CONVERSATIONS.md) · [LANDING_COPY.md](./LANDING_COPY.md) · [METRICS.md](./METRICS.md)
