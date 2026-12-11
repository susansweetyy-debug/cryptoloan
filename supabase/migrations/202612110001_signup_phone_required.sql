-- Enforce that every Auth account created for Cryptoloan supplies a phone
-- number in international E.164 format. The number is not SMS-verified.
create or replace function public.require_signup_phone_number()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  submitted_phone text;
begin
  submitted_phone := new.raw_user_meta_data ->> 'phone_number';

  if submitted_phone is null or submitted_phone !~ '^\+[1-9][0-9]{7,14}$' then
    raise exception using
      errcode = '23514',
      message = 'PHONE_NUMBER_REQUIRED';
  end if;

  return new;
end;
$$;

revoke all on function public.require_signup_phone_number() from public, anon, authenticated;

drop trigger if exists require_signup_phone_number on auth.users;
create trigger require_signup_phone_number
  before insert on auth.users
  for each row execute function public.require_signup_phone_number();
