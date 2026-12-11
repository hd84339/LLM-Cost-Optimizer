# Architecture & Requirements — TokenWise

## 1. Requirement Checklist (Step 1 Audit)

> **Source Note:** The workspace did not contain a separate project reference file at initialization. Requirements below are compiled from the Project Master Instructions and Phase 0 Specification. Items marked `[PENDING BRIEF]` require confirmation against the original Meterline assignment reference file if additional criteria exist.

### Mandatory Product Features
- [ ] Multi-provider LLM workload configuration *(Phase 2)*
- [ ] Plain-English workload extraction using a server-side LLM with manual fallback *(Phase 3)*
- [ ] Provider pricing registry and documented quality tiers *(Phase 4)*
- [ ] Deterministic cost calculation engine *(Phase 5)*
- [ ] Model downgrade recommendations based on documented quality tiers *(Phase 4–5)*
- [ ] Prompt caching and batch pricing optimization *(Phase 5)*
- [ ] Intelligent model routing modeling *(Phase 5)*
- [ ] Committed-capacity discount calculations *(Phase 5)*
- [ ] Detailed optimization results dashboard with Recharts *(Phase 6)*
- [ ] Email-based lead capture & Resend transactional email *(Phase 7)*
- [ ] Public shareable reports & social previews *(Phase 8)*

### Technical & Engineering Requirements
- [x] Next.js App Router with `src/` directory and `@/*` import alias *(Phase 0)*
- [x] Strict TypeScript (`"strict": true`) with zero unnecessary `any` *(Phase 0)*
- [x] Tailwind CSS + ESLint configured *(Phase 0)*
- [x] Zod, React Hook Form, `@hookform/resolvers`, `@supabase/supabase-js`, Recharts, Lucide React installed *(Phase 0)*
- [x] Vitest, Testing Library, and Playwright configured *(Phase 0)*
- [x] `.env.example` separating public (`NEXT_PUBLIC_*`) and server-only credentials *(Phase 0)*
- [ ] Cost engine isolated from React components and UI *(Phase 5 — boundary defined in Phase 0)*
- [ ] AI guardrails: Zod schema validation, input length limits, timeouts, rate limiting, and strict daily spending budget *(Phase 3 & 9)*
- [ ] Security hardening, CI/CD with GitHub Actions, Vercel deployment *(Phase 9–10)*

### Required Documentation (13 Files)
- [x] `README.md`, `ARCHITECTURE.md`, `BUILD_LOG.md`, `TESTS.md` *(Initialized in Phase 0)*
- [x] `RETRO.md`, `PRICING_SOURCES.md`, `MODEL_TIERS.md`, `PROMPTS.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `CUSTOMER_CONVERSATIONS.md`, `LANDING_COPY.md`, `METRICS.md` *(Initialized in Phase 0 with pending phase markers)*

### Evaluation, Submission & Timeline Constraints
- [ ] `[PENDING BRIEF]` Exact grading rubric and evaluation weights from the original Meterline assignment brief
- [ ] `[PENDING BRIEF]` Final submission format / portal instructions from the original brief
- [ ] Six-day assignment constraint: meaningful Conventional Commits across at least 5 different calendar days (no artificial or backdated commits)

---

## 2. System Architecture & Dependency Rules

TokenWise follows a strict layered architecture inside `src/` so deterministic financial calculations remain testable, auditable, and independent of React rendering or LLM non-determinism.

```text
src/
├── app/                      # Next.js App Router pages & server API route handlers
│   ├── api/health/route.ts   # Phase 0 health probe
│   ├── layout.tsx            # Root App Router layout
│   ├── page.tsx              # Root entry (Phase 0 placeholder; Phase 1 landing)
│   └── globals.css           # Tailwind CSS entry & base tokens
├── components/               # (Phase 1+) Pure UI & feature presentation components
│   ├── shared/               # Reusable design primitives (Nav, Footer, Cards, etc.)
│   └── features/             # Domain UI modules (Workload form, Charts, Report views)
├── lib/                      # Framework-agnostic business logic & integrations
│   ├── cost-engine/          # (Phase 5) Pure deterministic cost & savings calculator
│   ├── pricing/              # (Phase 4) Structured provider pricing registry
│   ├── recommendations/      # (Phase 4–5) Quality-tier-constrained model recommendations
│   ├── validation/           # Zod schemas (env in Phase 0; workload/AI/lead in Phases 2–7)
│   ├── security/             # Server-only guards, rate limiting, budget enforcement
│   └── db/                   # (Phase 7) Supabase PostgreSQL data access layer
└── types/                    # Shared TypeScript domain contracts (zero runtime deps)
tests/
├── unit/                     # Vitest unit & component tests
└── e2e/                      # Playwright end-to-end tests
```

*(Note: Directories for later phases — `components/`, `cost-engine/`, `pricing/`, `recommendations/`, and `db/` — are omitted from disk in Phase 0 to avoid unnecessary empty folders or dead stubs, and will be created in their respective phases.)*

### Architectural Boundaries
1. **Cost Engine Isolation:** `src/lib/cost-engine/`, `src/lib/pricing/`, and `src/lib/recommendations/` must never import `react`, `next/*`, or UI components. They accept validated TypeScript domain objects and return deterministic numeric outputs.
2. **AI Boundary:** Server-side LLM calls (Phase 3) may only extract structured workload fields into a Zod-validated schema. The LLM never computes prices, discounts, or final model recommendations.
3. **Secret Isolation:** `src/lib/security/env-guard.ts` enforces that server credentials (`SUPABASE_SERVICE_ROLE_KEY`, `LLM_API_KEY`, `RESEND_API_KEY`) are only read in server contexts and never bundled into `NEXT_PUBLIC_*` client payloads.

## 3. Data Flow Overview *(Planned Phases 2–8)*

1. **Intake (Phases 2–3):** User enters workload parameters manually or via plain-English text -> validated with Zod -> stored/passed to analysis.
2. **Pricing & Optimization (Phases 4–5):** Validated workload -> deterministic lookup in `pricing/` + `recommendations/` -> pure calculation in `cost-engine/` -> structured optimization breakdown.
3. **Persistence & Sharing (Phases 7–8):** Saved reports and leads persisted via server API routes to Supabase PostgreSQL -> optional transactional summary via Resend -> read-only public report route.
