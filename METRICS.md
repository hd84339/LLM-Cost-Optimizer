# Product Metrics & Telemetry — TokenWise

## North Star Metric
**Weekly Qualified Savings Audits Saved (`reports` persisted with >= 1 non-default workload and `$100+/mo` modeled savings).**

Counting simple page views or bare report renders creates vanity inflation. A saved report linked to a real work email proves three things simultaneously: (1) a builder trusted the deterministic pricing & tier math enough to evaluate their own token volumes, (2) real economic waste was uncovered, and (3) the team intends to reference or share the report internally (`/report/[slug]`).

## Three Primary Input Metrics
1. **Intake-to-Results Activation Rate:** Percentage of `/analyze` visitors who configure or edit at least one workload and navigate to `/results` (target: `>= 45%`). Measures onboarding friction across both manual entry and plain-English AI intake.
2. **Post-Results Lead Conversion Rate:** Percentage of users viewing `/results` who submit `POST /api/reports` with a valid work email (target: `>= 25%` overall; `>= 35%` when modeled monthly savings exceed `$1,000`). Measures output credibility and report sharing intent.
3. **AI Extraction Usability Rate:** Percentage of `POST /api/ai/extract-workload` calls that parse cleanly without HTTP errors and result in confirmed workload creation inside `WorkloadWorkspace` (target: `>= 75%`), balanced against manual fallback resilience when rate limits or `$5.00/day` budget caps trigger.

## Initial Instrumentation Plan
- **Database Events (Supabase PostgreSQL / Server Repository):** Every `POST /api/reports` and `POST /api/alerts` writes timestamped records (`reports`, `workload_lines`, `leads`, `price_drop_alerts`), tracking workload counts, provider mix, modeled baseline vs. optimized spend, email delivery status (`sent` vs. `not_configured` vs. `failed`), and `monthly_spend_band` without exposing PII publicly.
- **Server-Side Intake Telemetry:** Structured non-PII status codes from `POST /api/ai/extract-workload` track latency, rate-limit `429` hits, daily budget `429` caps, and extraction fallback counts.
- **Shareable Report Views:** Server renders on `/report/[slug]` provide direct referral attribution into downstream `/analyze` conversion clicks (`Analyze your own workloads`).

## Pivot / Direction-Change Trigger
If **more than 150 users reach `/results` over two consecutive weeks** and **post-results lead conversion remains below `8%` (fewer than 12 saved reports)**—while qualitative feedback shows distrust in model downgrade recommendations—TokenWise must pause expansion features and ship **side-by-side prompt evaluation snippets / real latency-cost benchmarking** before scaling outbound GTM.
