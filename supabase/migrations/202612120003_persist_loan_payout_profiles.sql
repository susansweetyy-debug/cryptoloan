-- User payout addresses and salted password hashes are private server data.
create table if not exists public.loan_payout_profiles (
  account_id uuid primary key references auth.users(id) on delete cascade,
  payout_address text not null,
  password_hash text not null,
  updated_at timestamptz not null default now(),
  constraint loan_payout_address_length check (char_length(payout_address) between 10 and 128),
  constraint loan_payout_password_hash_length check (char_length(password_hash) between 100 and 200)
);

alter table public.loan_payout_profiles enable row level security;
revoke all on public.loan_payout_profiles from anon, authenticated;
grant all on public.loan_payout_profiles to service_role;
