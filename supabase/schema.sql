-- TokenTrim by Meterline — Supabase (Postgres) Schema Draft (Day 1)
-- Service-role key is strictly server-side. RLS is enabled on all tables.

create extension if not exists "pgcrypto";

-- 1. Shareable sanitized report snapshots
create table if not exists public.reports (
  id text primary key,
  pricing_version text not null,
  inputs_json jsonb not null,
  results_json jsonb not null,
  total_current_monthly_usd numeric(12, 2) not null,
  total_optimized_monthly_usd numeric(12, 2) not null,
  total_annual_savings_usd numeric(12, 2) not null,
  created_at timestamptz not null default now()
);

create index if not exists reports_created_at_idx on public.reports (created_at desc);

alter table public.reports enable row level security;

-- Public reports contain only sanitized workload inputs/outputs (no email or company).
-- Writes occur strictly via the server-side service_role key.
create policy "Allow public read of sanitized reports"
  on public.reports
  for select
  to anon, authenticated
  using (true);

-- 2. Captured leads (strictly private, server-side only)
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  report_id text references public.reports(id) on delete set null,
  email text not null,
  company text,
  role text,
  monthly_spend_band text,
  consent_accepted boolean not null default false,
  wants_price_alerts boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_email_idx on public.leads (email);

alter table public.leads enable row level security;
-- No anon/authenticated policies: leads are exclusively read/written via service_role.

-- 3. LLMOps token & cost ledger (no prompt content or PII)
create table if not exists public.ai_usage_logs (
  id uuid primary key default gen_random_uuid(),
  usage_date date not null default current_date,
  model text not null,
  input_tokens integer not null check (input_tokens >= 0),
  output_tokens integer not null check (output_tokens >= 0),
  estimated_cost_usd numeric(10, 6) not null check (estimated_cost_usd >= 0),
  status text not null check (status in ('success', 'repaired', 'failed', 'timeout', 'capped')),
  created_at timestamptz not null default now()
);

create index if not exists ai_usage_logs_date_idx on public.ai_usage_logs (usage_date);

alter table public.ai_usage_logs enable row level security;
-- Strictly server-side via service_role.

-- 4. Postgres-backed IP rate limit fallback (if Upstash Redis is not configured)
create table if not exists public.rate_limits (
  key text primary key,
  window_start timestamptz not null default now(),
  request_count integer not null default 1 check (request_count >= 0)
);

alter table public.rate_limits enable row level security;
-- Strictly server-side via service_role.
