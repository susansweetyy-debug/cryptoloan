-- One authoritative account balance and an auditable, cent-accurate ledger.
create table if not exists public.loan_wallets (
  account_id uuid primary key references auth.users(id) on delete cascade,
  balance_cents bigint not null default 0 check (balance_cents >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.loan_debts (
  application_id text primary key references public.loan_applications(id) on delete cascade,
  account_id uuid not null references auth.users(id) on delete cascade,
  original_due_cents bigint not null check (original_due_cents >= 0),
  remaining_due_cents bigint not null check (remaining_due_cents >= 0),
  due_at timestamptz,
  status text not null check (status in ('due', 'paid')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists loan_debts_account_due_idx on public.loan_debts(account_id, due_at, created_at) where remaining_due_cents > 0;

create table if not exists public.loan_wallet_requests (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('deposit', 'withdrawal')),
  amount_cents bigint not null check (amount_cents > 0),
  method_id text not null,
  reference text not null,
  destination text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  admin_note text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);
create index if not exists loan_wallet_requests_queue_idx on public.loan_wallet_requests(kind, status, created_at desc);
create index if not exists loan_wallet_requests_account_idx on public.loan_wallet_requests(account_id, created_at desc);

create table if not exists public.loan_wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('deposit', 'withdrawal', 'loan_disbursement', 'external_loan_repayment')),
  amount_cents bigint not null,
  due_applied_cents bigint not null default 0 check (due_applied_cents >= 0),
  balance_after_cents bigint not null check (balance_after_cents >= 0),
  request_id uuid references public.loan_wallet_requests(id),
  application_id text references public.loan_applications(id),
  idempotency_key text not null unique,
  reference text,
  created_at timestamptz not null default now()
);
create index if not exists loan_wallet_transactions_account_idx on public.loan_wallet_transactions(account_id, created_at desc);

alter table public.loan_wallets enable row level security;
alter table public.loan_debts enable row level security;
alter table public.loan_wallet_requests enable row level security;
alter table public.loan_wallet_transactions enable row level security;
revoke all on public.loan_wallets, public.loan_debts, public.loan_wallet_requests, public.loan_wallet_transactions from anon, authenticated;
grant all on public.loan_wallets, public.loan_debts, public.loan_wallet_requests, public.loan_wallet_transactions to service_role;

-- Existing funded loans become debt obligations only; historical payouts are not credited again.
insert into public.loan_debts(application_id, account_id, original_due_cents, remaining_due_cents, due_at, status)
select id,
       account_id,
       greatest(0, round((payload->>'totalDue')::numeric * 100)::bigint),
       case when payload->>'repaymentStatus' = 'repaid' then 0 else least(
         greatest(0, round((payload->>'totalDue')::numeric * 100)::bigint),
         greatest(0, coalesce(nullif(payload->>'remainingDueCents','')::bigint, round((payload->>'totalDue')::numeric * 100)::bigint))
       ) end,
       case when nullif(payload->>'dueAt', '') is null then null else to_timestamp((payload->>'dueAt')::numeric / 1000) end,
       case when payload->>'repaymentStatus' = 'repaid' then 'paid' else 'due' end
from public.loan_applications
where account_id is not null and nullif(payload->>'fundedAt', '') is not null and (payload->>'fundedAt')::numeric > 0
on conflict (application_id) do nothing;

-- The prior account UI showed approved, unfunded Starter loans as available
-- payout. Move those existing credits into the new wallet once, without
-- re-crediting loans already paid out or funded.
with legacy as (
  select id, account_id,
         round((payload->>'amount')::numeric*100)::bigint amount_cents,
         round((payload->>'totalDue')::numeric*100)::bigint due_cents,
         row_number() over (partition by account_id order by created_at,id) seq,
         sum(round((payload->>'amount')::numeric*100)::bigint) over (partition by account_id order by created_at,id) cumulative_cents
  from public.loan_applications a
  where account_id is not null and status='approved' and payload->>'product'='starter'
    and coalesce(payload->>'repaymentStatus','') <> 'repaid'
    and coalesce(payload->>'withdrawalRequestId','null')='null'
    and coalesce((payload->>'fundedAt')::numeric,0)=0
    and round((payload->>'amount')::numeric*100)>0
    and not exists(select 1 from public.loan_wallet_transactions t where t.idempotency_key='loan-disbursement:'||a.id)
), totals as (
  select account_id,sum(amount_cents) amount_cents from legacy group by account_id
)
insert into public.loan_wallets(account_id,balance_cents)
select account_id,amount_cents from totals
on conflict(account_id) do update set balance_cents=public.loan_wallets.balance_cents+excluded.balance_cents,updated_at=now();

with legacy as (
  select id,account_id,round((payload->>'amount')::numeric*100)::bigint amount_cents,
         row_number() over(partition by account_id order by created_at,id) seq,
         sum(round((payload->>'amount')::numeric*100)::bigint) over(partition by account_id order by created_at,id) cumulative_cents
  from public.loan_applications a
  where account_id is not null and status='approved' and payload->>'product'='starter'
    and coalesce(payload->>'repaymentStatus','') <> 'repaid'
    and coalesce(payload->>'withdrawalRequestId','null')='null'
    and coalesce((payload->>'fundedAt')::numeric,0)=0
    and round((payload->>'amount')::numeric*100)>0
    and not exists(select 1 from public.loan_wallet_transactions t where t.idempotency_key='loan-disbursement:'||a.id)
), base as (
  select w.account_id,w.balance_cents-coalesce(l.total_cents,0) base_cents
  from public.loan_wallets w
  join (select account_id,sum(amount_cents) total_cents from legacy group by account_id) l using(account_id)
)
insert into public.loan_wallet_transactions(account_id,kind,amount_cents,due_applied_cents,balance_after_cents,application_id,idempotency_key,reference,created_at)
select l.account_id,'loan_disbursement',l.amount_cents,0,b.base_cents+l.cumulative_cents,l.id,'loan-disbursement:'||l.id,'legacy-starter:'||l.id,now()
from legacy l join base b using(account_id)
on conflict(idempotency_key) do nothing;

with legacy as (
  select id,account_id,payload,
         round((payload->>'amount')::numeric*100)::bigint amount_cents,
         round((payload->>'totalDue')::numeric*100)::bigint due_cents,
         (extract(epoch from now())*1000)::bigint funded_ms,
         (extract(epoch from now()+interval '7 days')*1000)::bigint due_ms
  from public.loan_applications a
  where account_id is not null and status='approved' and payload->>'product'='starter'
    and coalesce(payload->>'repaymentStatus','') <> 'repaid'
    and coalesce(payload->>'withdrawalRequestId','null')='null'
    and coalesce((payload->>'fundedAt')::numeric,0)=0
    and round((payload->>'amount')::numeric*100)>0
    and exists(select 1 from public.loan_wallet_transactions t where t.idempotency_key='loan-disbursement:'||a.id)
)
update public.loan_applications a set workflow_step=9,updated_at=now(),
  payload=jsonb_set(jsonb_set(jsonb_set(jsonb_set(jsonb_set(a.payload,'{workflowStep}','9'::jsonb,true),'{fundedAt}',to_jsonb(l.funded_ms),true),'{dueAt}',to_jsonb(l.due_ms),true),'{repaymentStatus}','"due"'::jsonb,true),'{remainingDueCents}',to_jsonb(l.due_cents),true)
  || jsonb_build_object('history',coalesce(a.payload->'history','[]'::jsonb)||jsonb_build_array(jsonb_build_object('at',l.funded_ms,'label','Prêt Starter migré au solde du compte')))
from legacy l where a.id=l.id;

insert into public.loan_debts(application_id,account_id,original_due_cents,remaining_due_cents,due_at,status)
select id,account_id,due_cents,due_cents,to_timestamp(due_ms/1000.0),'due' from (
  select id,account_id,round((payload->>'totalDue')::numeric*100)::bigint due_cents,(extract(epoch from now()+interval '7 days')*1000)::bigint due_ms
  from public.loan_applications where account_id is not null and payload->>'product'='starter' and workflow_step=9
) migrated
where exists(select 1 from public.loan_wallet_transactions t where t.application_id=migrated.id and t.reference='legacy-starter:'||migrated.id)
on conflict(application_id) do nothing;

update public.loan_applications
set payload = jsonb_set(
  payload,
  '{remainingDueCents}',
  to_jsonb(case when payload->>'repaymentStatus' = 'repaid' then 0 else least(
    greatest(0, round((payload->>'totalDue')::numeric * 100)::bigint),
    greatest(0, coalesce(nullif(payload->>'remainingDueCents','')::bigint, round((payload->>'totalDue')::numeric * 100)::bigint))
  ) end),
  true
)
where account_id is not null and nullif(payload->>'fundedAt', '') is not null
  and nullif(payload->>'remainingDueCents','') is null;

create or replace function public.submit_loan_wallet_request(
  p_account_id uuid, p_kind text, p_amount_cents bigint, p_method_id text, p_reference text, p_destination text default null
) returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_balance bigint;
  v_reserved bigint;
  v_method_active boolean := false;
  v_saved_method text;
  v_saved_address text;
  v_request public.loan_wallet_requests;
begin
  if p_kind not in ('deposit', 'withdrawal') or p_amount_cents <= 0 or p_amount_cents > 100000000000 then
    raise exception 'INVALID_WALLET_REQUEST';
  end if;
  if length(trim(coalesce(p_reference, ''))) < 4 or length(trim(p_reference)) > 180 then raise exception 'INVALID_REFERENCE'; end if;

  if p_kind = 'deposit' then
    select exists (
      select 1 from public.platform_settings s, jsonb_array_elements(coalesce(s.settings->'depositMethods', '[]'::jsonb)) m
      where s.id = 'default' and m->>'id' = p_method_id and coalesce((m->>'active')::boolean, false)
    ) into v_method_active;
    if not v_method_active then raise exception 'DEPOSIT_METHOD_UNAVAILABLE'; end if;
  else
    select method_id, payout_address into v_saved_method, v_saved_address from public.loan_payout_profiles where account_id = p_account_id;
    select exists (
      select 1 from public.platform_settings s, jsonb_array_elements(coalesce(s.settings->'payoutMethods', '[]'::jsonb)) m
      where s.id = 'default' and m->>'id' = p_method_id and coalesce((m->>'active')::boolean, false)
    ) into v_method_active;
    if not v_method_active or v_saved_method is distinct from p_method_id or coalesce(v_saved_address, '') = '' then raise exception 'PAYOUT_METHOD_UNAVAILABLE'; end if;
  end if;

  insert into public.loan_wallets(account_id) values (p_account_id) on conflict do nothing;
  select balance_cents into v_balance from public.loan_wallets where account_id = p_account_id for update;
  if p_kind = 'withdrawal' then
    select coalesce(sum(amount_cents), 0) into v_reserved from public.loan_wallet_requests where account_id = p_account_id and kind = 'withdrawal' and status = 'pending';
    if p_amount_cents > v_balance - v_reserved then raise exception 'INSUFFICIENT_BALANCE'; end if;
  end if;
  insert into public.loan_wallet_requests(account_id, kind, amount_cents, method_id, reference, destination)
  values (p_account_id, p_kind, p_amount_cents, p_method_id, trim(p_reference), case when p_kind = 'withdrawal' then v_saved_address else null end)
  returning * into v_request;
  return to_jsonb(v_request);
end $$;

create or replace function public.resolve_loan_wallet_request(p_request_id uuid, p_decision text, p_note text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_request public.loan_wallet_requests;
  v_balance bigint;
  v_remaining bigint;
  v_apply bigint := 0;
  v_this_apply bigint := 0;
  v_debt public.loan_debts;
  v_tx_kind text;
begin
  if p_decision not in ('approved', 'rejected') then raise exception 'INVALID_DECISION'; end if;
  select * into v_request from public.loan_wallet_requests where id = p_request_id for update;
  if not found or v_request.status <> 'pending' then raise exception 'REQUEST_NOT_PENDING'; end if;
  insert into public.loan_wallets(account_id) values (v_request.account_id) on conflict do nothing;
  select balance_cents into v_balance from public.loan_wallets where account_id = v_request.account_id for update;

  if p_decision = 'approved' and v_request.kind = 'deposit' then
    v_remaining := v_request.amount_cents;
    for v_debt in select * from public.loan_debts where account_id = v_request.account_id and remaining_due_cents > 0 order by due_at nulls last, created_at for update loop
      exit when v_remaining = 0;
      v_this_apply := least(v_remaining, v_debt.remaining_due_cents);
      v_remaining := v_remaining - v_this_apply;
      v_apply := v_apply + v_this_apply;
      update public.loan_debts set remaining_due_cents = remaining_due_cents - v_this_apply,
        status = case when remaining_due_cents - v_this_apply = 0 then 'paid' else 'due' end, updated_at = now()
      where application_id = v_debt.application_id returning * into v_debt;
      update public.loan_applications set payload = jsonb_set(jsonb_set(payload, '{remainingDueCents}', to_jsonb(v_debt.remaining_due_cents), true),
        '{repaymentStatus}', to_jsonb(case when v_debt.remaining_due_cents = 0 then 'repaid' else 'due' end), true), updated_at = now()
      where id = v_debt.application_id;
    end loop;
    v_balance := v_balance + v_remaining;
    v_tx_kind := 'deposit';
  elsif p_decision = 'approved' then
    if v_balance < v_request.amount_cents then raise exception 'INSUFFICIENT_BALANCE'; end if;
    v_balance := v_balance - v_request.amount_cents;
    v_tx_kind := 'withdrawal';
  end if;

  update public.loan_wallet_requests set status = p_decision, admin_note = nullif(trim(coalesce(p_note,'')),''), resolved_at = now() where id = p_request_id returning * into v_request;
  if p_decision = 'approved' then
    update public.loan_wallets set balance_cents = v_balance, updated_at = now() where account_id = v_request.account_id;
    insert into public.loan_wallet_transactions(account_id, kind, amount_cents, due_applied_cents, balance_after_cents, request_id, idempotency_key, reference)
    values(v_request.account_id, v_tx_kind, case when v_tx_kind='withdrawal' then -v_request.amount_cents else v_request.amount_cents end,
      case when v_tx_kind='deposit' then v_apply else 0 end, v_balance, v_request.id, 'wallet-request:'||v_request.id::text, v_request.reference)
    on conflict (idempotency_key) do nothing;
  end if;
  return jsonb_build_object('request', to_jsonb(v_request), 'balanceCents', v_balance, 'dueAppliedCents', case when v_request.kind='deposit' and p_decision='approved' then v_apply else 0 end);
end $$;

create or replace function public.credit_loan_to_wallet(p_application_id text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_app public.loan_applications;
  v_account uuid;
  v_amount bigint;
  v_due bigint;
  v_balance bigint;
  v_now timestamptz := now();
  v_due_at timestamptz;
  v_existing public.loan_wallet_transactions;
begin
  select * into v_app from public.loan_applications where id=p_application_id for update;
  if not found or v_app.account_id is null or v_app.status <> 'approved' then raise exception 'LOAN_NOT_CREDITABLE'; end if;
  v_account := v_app.account_id;
  v_amount := round((v_app.payload->>'amount')::numeric * 100)::bigint;
  v_due := round((v_app.payload->>'totalDue')::numeric * 100)::bigint;
  if v_amount <= 0 or v_due < v_amount then raise exception 'LOAN_AMOUNT_INVALID'; end if;
  select * into v_existing from public.loan_wallet_transactions where idempotency_key='loan-disbursement:'||p_application_id;
  if found then return jsonb_build_object('balanceCents',v_existing.balance_after_cents,'fundedAt',v_app.payload->>'fundedAt','dueAt',v_app.payload->>'dueAt','remainingDueCents',coalesce((v_app.payload->>'remainingDueCents')::bigint,v_due)); end if;
  if (v_app.payload->>'workflowStep')::int < 8 then raise exception 'LOAN_WORKFLOW_NOT_READY'; end if;
  v_due_at := case when v_app.payload->>'product'='starter' then v_now + interval '7 days' else v_now + make_interval(months => greatest(1,coalesce((v_app.payload->>'months')::int,1))) end;
  insert into public.loan_wallets(account_id) values(v_account) on conflict do nothing;
  select balance_cents into v_balance from public.loan_wallets where account_id=v_account for update;
  v_balance := v_balance + v_amount;
  update public.loan_wallets set balance_cents=v_balance, updated_at=v_now where account_id=v_account;
  insert into public.loan_debts(application_id,account_id,original_due_cents,remaining_due_cents,due_at,status)
    values(p_application_id,v_account,v_due,v_due,v_due_at,'due') on conflict(application_id) do nothing;
  update public.loan_applications set workflow_step=9, updated_at=v_now,
    payload=jsonb_set(jsonb_set(jsonb_set(jsonb_set(jsonb_set(payload,'{workflowStep}','9'::jsonb,true),'{fundedAt}',to_jsonb((extract(epoch from v_now)*1000)::bigint),true),'{dueAt}',to_jsonb((extract(epoch from v_due_at)*1000)::bigint),true),'{repaymentStatus}','"due"'::jsonb,true),'{remainingDueCents}',to_jsonb(v_due),true)
      || jsonb_build_object('history', coalesce(payload->'history','[]'::jsonb) || jsonb_build_array(jsonb_build_object('at',(extract(epoch from v_now)*1000)::bigint,'label','Prêt crédité au solde du compte')))
  where id=p_application_id;
  insert into public.loan_wallet_transactions(account_id,kind,amount_cents,due_applied_cents,balance_after_cents,application_id,idempotency_key,reference)
    values(v_account,'loan_disbursement',v_amount,0,v_balance,p_application_id,'loan-disbursement:'||p_application_id,'loan:'||p_application_id);
  return jsonb_build_object('balanceCents',v_balance,'fundedAt',(extract(epoch from v_now)*1000)::bigint,'dueAt',(extract(epoch from v_due_at)*1000)::bigint,'remainingDueCents',v_due);
end $$;

create or replace function public.confirm_external_loan_repayment(p_application_id text)
returns void language plpgsql security definer set search_path = public as $$
declare v_debt public.loan_debts;
begin
  select * into v_debt from public.loan_debts where application_id=p_application_id for update;
  if not found then return; end if;
  update public.loan_debts set remaining_due_cents=0,status='paid',updated_at=now() where application_id=p_application_id;
  update public.loan_applications set payload=jsonb_set(jsonb_set(payload,'{remainingDueCents}','0'::jsonb,true),'{repaymentStatus}','"repaid"'::jsonb,true),updated_at=now() where id=p_application_id;
end $$;

create or replace function public.record_external_loan_repayment(p_application_id text, p_account_id uuid, p_amount_cents bigint, p_reference text)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_due loan_debts%rowtype;
  v_left bigint := greatest(0,p_amount_cents);
  v_apply bigint;
  v_balance bigint;
begin
  if p_amount_cents <= 0 then raise exception 'INVALID_REPAYMENT_AMOUNT'; end if;
  if exists(select 1 from loan_wallet_transactions where idempotency_key='external-repayment:'||p_application_id) then return; end if;
  insert into loan_wallets(account_id) values(p_account_id) on conflict do nothing;
  select balance_cents into v_balance from loan_wallets where account_id=p_account_id for update;
  for v_due in select * from loan_debts where account_id=p_account_id and remaining_due_cents>0 order by due_at nulls last,created_at for update loop
    exit when v_left=0;
    v_apply:=least(v_left,v_due.remaining_due_cents);
    v_left:=v_left-v_apply;
    update loan_debts set remaining_due_cents=remaining_due_cents-v_apply,status=case when remaining_due_cents-v_apply=0 then 'paid' else 'due' end,updated_at=now() where application_id=v_due.application_id returning * into v_due;
    update loan_applications set payload=jsonb_set(jsonb_set(payload,'{remainingDueCents}',to_jsonb(v_due.remaining_due_cents),true),'{repaymentStatus}',to_jsonb(case when v_due.remaining_due_cents=0 then 'repaid' else 'due' end),true),updated_at=now() where id=v_due.application_id;
  end loop;
  insert into loan_wallet_transactions(account_id,kind,amount_cents,due_applied_cents,balance_after_cents,application_id,idempotency_key,reference)
  values(p_account_id,'external_loan_repayment',p_amount_cents-v_left,p_amount_cents-v_left,v_balance,p_application_id,'external-repayment:'||p_application_id,p_reference);
end $$;

revoke all on function public.submit_loan_wallet_request(uuid,text,bigint,text,text,text) from public, anon, authenticated;
revoke all on function public.resolve_loan_wallet_request(uuid,text,text) from public, anon, authenticated;
revoke all on function public.credit_loan_to_wallet(text) from public, anon, authenticated;
revoke all on function public.confirm_external_loan_repayment(text) from public, anon, authenticated;
revoke all on function public.record_external_loan_repayment(text,uuid,bigint,text) from public, anon, authenticated;
grant execute on function public.submit_loan_wallet_request(uuid,text,bigint,text,text,text) to service_role;
grant execute on function public.resolve_loan_wallet_request(uuid,text,text) to service_role;
grant execute on function public.credit_loan_to_wallet(text) to service_role;
grant execute on function public.confirm_external_loan_repayment(text) to service_role;
grant execute on function public.record_external_loan_repayment(text,uuid,bigint,text) to service_role;
