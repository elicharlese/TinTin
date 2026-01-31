-- Create table for persisted automation budget rules
create extension if not exists "pgcrypto";

create table if not exists public.automation_budget_rules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  name text not null,
  type text not null check (type in ('INCOME_BASED','EXPENSE_BASED','50_30_20','CUSTOM')),
  rules jsonb not null,
  schedule jsonb not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists automation_budget_rules_user_id_idx on public.automation_budget_rules(user_id);
create index if not exists automation_budget_rules_type_idx on public.automation_budget_rules(type);
