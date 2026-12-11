-- Durable admin configuration and server-generated Crypto Jackpot catalog.
create table if not exists public.game_settings (
  id text primary key,
  config jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.game_settings enable row level security;
revoke all on public.game_settings from anon, authenticated;
grant all on public.game_settings to service_role;

create table if not exists public.game_combinations (
  id text primary key,
  category_id text not null,
  grid jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists game_combinations_category_idx
  on public.game_combinations (category_id, id);

alter table public.game_combinations enable row level security;
revoke all on public.game_combinations from anon, authenticated;
grant all on public.game_combinations to service_role;
