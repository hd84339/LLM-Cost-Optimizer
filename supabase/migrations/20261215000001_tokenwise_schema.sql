-- =============================================================================
-- TokenWise — Initial Production Schema (Meterline)
-- Phase 7: Reports, Workload Lines, Leads, and Price-Drop Alerts
-- =============================================================================

create extension if not exists pgcrypto;

-- 1. Optimization Reports (Publicly shareable via hard-to-guess public_slug; zero PII)
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  public_slug text not null unique check (char_length(public_slug) >= 16),
  title text not null default 'TokenWise Optimization Report',
  include_meterline_discount boolean not null default true,
  baseline_monthly_cost_usd numeric(12, 2) not null check (baseline_monthly_cost_usd >= 0),
  optimized_monthly_cost_usd numeric(12, 2) not null check (optimized_monthly_cost_usd >= 0),
  monthly_savings_usd numeric(12, 2) not null check (monthly_savings_usd >= 0),
  annual_savings_usd numeric(12, 2) not null check (annual_savings_usd >= 0),
  savings_pct numeric(5, 2) not null check (savings_pct >= 0 and savings_pct <= 100),
  summary_json jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_reports_public_slug on public.reports (public_slug);
create index if not exists idx_reports_created_at on public.reports (created_at desc);

-- 2. Workload Lines associated with each Report
create table if not exists public.workload_lines (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports (id) on delete cascade,
  client_workload_id text not null,
  label text not null default '',
  provider text not null,
  model_id text not null,
  monthly_requests bigint not null check (monthly_requests >= 0),
  avg_input_tokens integer not null check (avg_input_tokens >= 0),
  avg_output_tokens integer not null check (avg_output_tokens >= 0),
  task_type text not null,
  quality_requirement text not null,
  repeated_prefix_share_pct numeric(5, 2) not null check (repeated_prefix_share_pct >= 0 and repeated_prefix_share_pct <= 100),
  batch_eligible_share_pct numeric(5, 2) not null check (batch_eligible_share_pct >= 0 and batch_eligible_share_pct <= 100),
  result_json jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_workload_lines_report_id on public.workload_lines (report_id);

-- 3. Private Leads (Never exposed via public report endpoints or anon policies)
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports (id) on delete cascade,
  email text not null check (char_length(email) <= 254),
  company_name text,
  role text,
  monthly_spend_band text,
  email_delivery_status text not null default 'not_configured',
  created_at timestamptz not null default now()
);

create index if not exists idx_leads_report_id on public.leads (report_id);
create index if not exists idx_leads_email on public.leads (email);

-- 4. Price-Drop Alert Subscriptions (Private; server-only access)
create table if not exists public.price_drop_alerts (
  id uuid primary key default gen_random_uuid(),
  email text not null check (char_length(email) <= 254),
  provider text,
  model_id text,
  report_id uuid references public.reports (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_price_drop_alerts_email on public.price_drop_alerts (email);

-- Row Level Security: deny direct anonymous/public table access by default.
-- All reads/writes execute strictly through validated Next.js server routes
-- using the server-only service role key.
alter table public.reports enable row level security;
alter table public.workload_lines enable row level security;
alter table public.leads enable row level security;
alter table public.price_drop_alerts enable row level security;
