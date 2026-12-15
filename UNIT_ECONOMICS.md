# Unit Economics — TokenWise (Meterline)

> **Important Disclosure:** Because TokenWise has not yet launched commercially, all financial metrics below are explicit planning assumptions designed to stress-test Meterline's path from a free cost-intelligence wedge to committed-capacity SaaS/infrastructure revenue. Zero historical revenue is fabricated.

## Customer Value Assumptions
- **Target Audit Profile:** An average qualified team submits `$6,000/mo` (`$72,000/yr`) in baseline multi-provider LLM API spend across 2–4 production endpoints.
- **Direct Optimization Value:** Applying sequential non-double-counted levers (task-verified model downgrades, prompt caching, 24h batch processing, and 30% easy-traffic routing) conservatively reduces spend by ~35%–55% (`$2,100–$3,300/mo` gross savings).
- **Meterline Incremental Value:** Applying the assignment's assumed 20% committed-capacity discount on remaining `$3,000–$3,900/mo` post-optimization spend adds `$600–$780/mo` (`$7,200–$9,360/yr`) in incremental savings.

## Revenue Model, Contract Size & Margin Assumptions
Assume Meterline monetizes converted leads via an annual committed-capacity / FinOps management plan priced using either a **10% take rate on gross LLM spend managed** or a **$500/mo (`$6,000/yr`) average platform + commitment margin contract**:
- **Assumed ACV (Average Contract Value):** `$6,000/yr` (`$500/mo`) on a mid-tier startup committing `$3,000–$5,000/mo` in routed capacity. Larger multi-team enterprise accounts (`>$20,000/mo` LLM spend) yield `$18,000+` ACV, keeping blended ACV conservative at **`$6,500/yr`**.
- **Gross Margin Assumption:** Pure cost-intelligence and API orchestration software incurs minimal infrastructure overhead once workloads run:
  - Per-audit variable cost on TokenWise: up to `$0.005` per AI intake extraction (`LLM_DAILY_BUDGET_USD=$5.00` cap guards runaway spend), `<$0.001` per Supabase row write, and `<$0.001` per Resend confirmation email — under **`$0.02` total COGS per report**.
  - At commercial Meterline scale (post-conversion support + telemetry infrastructure), assume **78%–82% gross margin** (`~$5,200` gross profit per customer/year at `$6,500` ACV).

## Acquisition Cost (CAC) & Funnel Conversion Assumptions
1. **Organic / Content + Shareable Reports (`/report/[slug]`):**
   - Cost per `/analyze` visitor: `~$3` (engineering writing/community time amortized).
   - Funnel: `50%` reach `/results` -> `25%` submit work email (`$24` per captured lead) -> `8%` of leads convert to a paid Meterline annual contract -> **Organic Blended CAC ≈ `$300`**.
2. **Founder-Led Technical Outbound / Design Partners:**
   - SDR/founder engineering audit time + tooling: **`~$1,200` CAC** at `10%` demo-to-close rate.
3. **Blended Portfolio CAC Assumption:** At 70% PLG/organic and 30% outbound mix, **Blended CAC ≈ `$570`** (allowing comfortable room up to `$1,200` as volume scales).
   - **LTV / CAC Check** *(assuming 24-month net logo lifetime at `$5,200/yr` gross profit)*: LTV ≈ `$10,400`, yielding **`>8.5x` LTV/CAC** and **~1.5–3 month CAC payback**.

## Path to $1M ARR in 18 Months (Math Check)
Target: **`$1,000,000` ARR** by Month 18.
- Required paying customers at `$6,500` blended ACV: `$1,000,000 / $6,500 ≈ 154` active customers (or `125` customers if expansion lifts blended ACV to `$8,000`).
- **Pacing across 18 months:**
  - Months 1–3 (Validation & Design Partners): `8` customers (`$52K` ARR)
  - Months 4–9 (PLG Loop + Public Benchmarks): `+36` net new customers -> `44` total (`$286K` ARR)
  - Months 10–14 (Enterprise Multi-Provider Tier, `$10K+` deals): `+50` net new customers -> `94` total (`$611K` ARR)
  - Months 15–18 (Channel Partners & Annual Expansion): `+60` net new customers -> **`154` total (`$1,001,000` ARR)**
- Funnel volume required at `6%` conservative lead-to-paid conversion (`154 / 0.06 ≈ 2,567` email leads across 18 months ≈ **`143` leads/month**, or `~570` monthly `/results` completions at `25%` opt-in).
