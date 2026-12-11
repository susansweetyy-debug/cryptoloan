-- Persistent loan applications. Access is server-only through the service role.
create table if not exists public.loan_applications (
  id text primary key,
  account_id uuid references auth.users(id) on delete set null,
  session_id text not null,
  status text not null check (status in ('submitted', 'needs_documents', 'approved', 'rejected')),
  workflow_step smallint not null check (workflow_step between 1 and 9),
  created_at timestamptz not null,
  updated_at timestamptz not null,
  payload jsonb not null
);

create index if not exists loan_applications_account_created_idx
  on public.loan_applications (account_id, created_at desc);
create index if not exists loan_applications_status_created_idx
  on public.loan_applications (status, created_at desc);

alter table public.loan_applications enable row level security;
revoke all on public.loan_applications from anon, authenticated;
grant all on public.loan_applications to service_role;

-- Private bucket: only the API service role can access KYC files.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'loan-kyc',
  'loan-kyc',
  false,
  5242880,
  array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Do not add browser policies for this bucket. The API checks the application
-- owner/admin before reading, and accesses Storage with the service role.
