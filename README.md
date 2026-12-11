# TokenWise — LLM Cost Optimization SaaS (Meterline)

TokenWise is a deterministic LLM cost intelligence and optimization web application built for **Meterline**. It helps developers, startups, and engineering teams analyze multi-provider LLM API workloads and evaluate cost-reduction strategies without unnecessarily compromising output quality.

> **Project Status:** Phase 0 (Project Foundation and Architecture) complete/in-verification. Product UI, optimization engine, database persistence, and AI intake will be implemented in Phases 1–10.

## Planned Capabilities

- Multi-provider LLM workload configuration (OpenAI, Anthropic, Google, and custom/other providers)
- Plain-English workload extraction via server-side LLM with strict Zod validation and manual fallback
- Deterministic cost calculation engine completely decoupled from React UI
- Quality-tier-aware model downgrade recommendations
- Prompt caching, batch pricing, intelligent routing, and committed-capacity discount modeling
- Interactive analytics dashboard (Recharts), lead capture, transactional email reports (Resend), and public shareable report URLs

## Tech Stack

- **Framework:** Next.js (App Router) + React + TypeScript (strict mode)
- **Styling & UI:** Tailwind CSS + Lucide React (+ shadcn/ui planned in Phase 1)
- **Validation & Forms:** Zod + React Hook Form + `@hookform/resolvers`
- **Charts:** Recharts
- **Database & Email:** Supabase PostgreSQL + Resend
- **Testing & CI/CD:** Vitest + Testing Library + Playwright + GitHub Actions + Vercel

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy the environment template and fill in your credentials:
   ```bash
   cp .env.example .env.local
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

## Available Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint across the repository |
| `npm run typecheck` | Run TypeScript compiler checks (`tsc --noEmit`) |
| `npm run test` | Run Vitest unit tests |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run test:e2e` | Run Playwright end-to-end tests |

## Project Documentation

- [ARCHITECTURE.md](./ARCHITECTURE.md) — Requirement checklist, system architecture, and module boundaries
- [BUILD_LOG.md](./BUILD_LOG.md) — Chronological engineering log across phases
- [TESTS.md](./TESTS.md) — Unit, integration, and end-to-end test ledger
- [PRICING_SOURCES.md](./PRICING_SOURCES.md) — Provider pricing sources *(Pending Phase 4)*
- [MODEL_TIERS.md](./MODEL_TIERS.md) — Model quality tier definitions *(Pending Phase 4)*
- [PROMPTS.md](./PROMPTS.md) — AI workload extraction prompts and schemas *(Pending Phase 3)*
- [RETRO.md](./RETRO.md) — Engineering retrospective *(Pending Phase 10)*
- [GTM.md](./GTM.md) — Go-to-market notes *(Pending later phases)*
- [UNIT_ECONOMICS.md](./UNIT_ECONOMICS.md) — SaaS unit economics *(Pending later phases)*
- [CUSTOMER_CONVERSATIONS.md](./CUSTOMER_CONVERSATIONS.md) — Customer discovery log *(Pending real conversations)*
- [LANDING_COPY.md](./LANDING_COPY.md) — Landing page messaging *(Pending Phase 1)*
- [METRICS.md](./METRICS.md) — Product & engineering metrics *(Pending later phases)*
