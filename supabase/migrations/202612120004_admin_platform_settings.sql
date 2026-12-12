-- Durable configuration managed by the private admin panel.
create table if not exists public.platform_settings (
  id text primary key check (id = 'default'),
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.platform_settings enable row level security;
revoke all on public.platform_settings from anon, authenticated;
grant all on public.platform_settings to service_role;

alter table public.loan_payout_profiles add column if not exists method_id text not null default 'crypto-wallet';

-- A rotated admin key is stored only as a salted scrypt digest.
create table if not exists public.admin_security (
  id text primary key check (id = 'default'),
  salt text not null,
  key_hash text not null,
  updated_at timestamptz not null default now()
);
alter table public.admin_security enable row level security;
revoke all on public.admin_security from anon, authenticated;
grant all on public.admin_security to service_role;
