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
