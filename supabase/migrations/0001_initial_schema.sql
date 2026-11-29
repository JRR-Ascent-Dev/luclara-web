-- =====================================================================
-- LuClara: Migration 0001, initial schema
-- Milestone 2: profiles, read ledger, subscriptions, settings, audit log
-- Implements ADR-0001 (admin editor support) and ADR-0003 (billing rules)
--
-- Run once in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Settings (editable in the Table Editor, no code change needed)
-- ---------------------------------------------------------------------
create table public.app_settings (
  key         text primary key,
  value       text not null,
  description text,
  updated_at  timestamptz not null default now()
);

insert into public.app_settings (key, value, description) values
  ('free_trial_reads',   '3', 'Number of free reads granted to every new account'),
  ('grant_expiry_months','6', 'Months before unused reads in a grant expire');

-- ---------------------------------------------------------------------
-- 2. Profiles: one row per user, removed automatically with the user
-- ---------------------------------------------------------------------
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null,
  is_admin    boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 3. Read ledger: grants (reads given) and events (reads used)
--    No profile text is ever stored here.
-- ---------------------------------------------------------------------
create table public.read_grants (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  quantity    integer not null check (quantity > 0),
  source      text not null check (source in ('free_trial', 'subscription', 'admin', 'promo')),
  granted_at  timestamptz not null default now(),
  expires_at  timestamptz not null,
  note        text,
  constraint expires_after_granted check (expires_at > granted_at)
);
create index read_grants_user_expiry_idx on public.read_grants (user_id, expires_at);

create table public.read_events (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  grant_id    uuid not null references public.read_grants (id) on delete cascade,
  created_at  timestamptz not null default now()
);
create index read_events_grant_idx on public.read_events (grant_id);
create index read_events_user_idx  on public.read_events (user_id);

-- Remaining reads per grant: always calculated, never stored
create view public.read_grant_balances
with (security_invoker = true) as
select
  g.id          as grant_id,
  g.user_id,
  g.source,
  g.quantity,
  g.granted_at,
  g.expires_at,
  g.note,
  g.quantity - count(e.id)::integer as remaining
from public.read_grants g
left join public.read_events e on e.grant_id = g.id
group by g.id;

-- ---------------------------------------------------------------------
-- 4. Subscriptions: written ONLY by the payments webhook (ADR-0003)
-- ---------------------------------------------------------------------
create table public.subscriptions (
  user_id                  uuid primary key references auth.users (id) on delete cascade,
  provider                 text not null check (provider in ('stub', 'paddle')),
  provider_customer_id     text,
  provider_subscription_id text,
  status                   text not null check (status in ('active', 'past_due', 'paused', 'canceled')),
  current_period_end       timestamptz,
  updated_at               timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 5. Audit log (ADR-0001): every change to key tables, from app or dashboard
--    Email addresses are stripped so deleted accounts leave no email behind.
-- ---------------------------------------------------------------------
create table public.admin_audit_log (
  id          bigint generated always as identity primary key,
  table_name  text not null,
  row_key     text,
  action      text not null,
  old_data    jsonb,
  new_data    jsonb,
  changed_by  text not null,
  changed_at  timestamptz not null default now()
);
create index admin_audit_log_changed_at_idx on public.admin_audit_log (changed_at desc);

create or replace function public.audit_row_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old jsonb := case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) - 'email' end;
  v_new jsonb := case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) - 'email' end;
  v_key text  := coalesce(v_new ->> 'id', v_old ->> 'id', v_new ->> 'user_id', v_old ->> 'user_id');
begin
  insert into public.admin_audit_log (table_name, row_key, action, old_data, new_data, changed_by)
  values (
    tg_table_name,
    v_key,
    tg_op,
    v_old,
    v_new,
    coalesce(auth.uid()::text, current_user)  -- a user id from the app, or e.g. 'postgres' from the dashboard
  );
  return coalesce(new, old);
end;
$$;

create trigger audit_profiles      after insert or update or delete on public.profiles      for each row execute function public.audit_row_change();
create trigger audit_read_grants   after insert or update or delete on public.read_grants   for each row execute function public.audit_row_change();
create trigger audit_subscriptions after insert or update or delete on public.subscriptions for each row execute function public.audit_row_change();
create trigger audit_app_settings  after insert or update or delete on public.app_settings  for each row execute function public.audit_row_change();

-- ---------------------------------------------------------------------
-- 6. updated_at housekeeping
-- ---------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger touch_profiles      before update on public.profiles      for each row execute function public.touch_updated_at();
create trigger touch_subscriptions before update on public.subscriptions for each row execute function public.touch_updated_at();
create trigger touch_app_settings  before update on public.app_settings  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- 7. New account: create the profile and grant the free trial reads
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_free   integer := coalesce((select value::integer from public.app_settings where key = 'free_trial_reads'), 3);
  v_months integer := coalesce((select value::integer from public.app_settings where key = 'grant_expiry_months'), 6);
begin
  insert into public.profiles (id, email) values (new.id, coalesce(new.email, ''));

  if v_free > 0 then
    insert into public.read_grants (user_id, quantity, source, expires_at, note)
    values (new.id, v_free, 'free_trial', now() + make_interval(months => v_months), 'Welcome reads');
  end if;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- 8. Functions the app calls
-- ---------------------------------------------------------------------

-- The signed-in user's status: reads left, first visit or not, subscription
create or replace function public.get_my_status()
returns json
language sql
stable
security definer
set search_path = ''
as $$
  select json_build_object(
    'reads_remaining', coalesce((
        select sum(b.remaining) from public.read_grant_balances b
        where b.user_id = auth.uid() and b.expires_at > now() and b.remaining > 0), 0)::integer,
    'has_read_before', exists (select 1 from public.read_events e where e.user_id = auth.uid()),
    'subscription_status', (select s.status from public.subscriptions s where s.user_id = auth.uid())
  )
  where auth.uid() is not null;
$$;

-- Use one read. Server-side only (secret key). Takes from the grant that
-- expires soonest. Raises NO_READS_REMAINING when the user is out.
create or replace function public.consume_read(p_user_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_grant uuid;
  v_event uuid;
begin
  -- Lock this user's grants so two simultaneous reads can't both take the last one
  perform 1 from public.read_grants where user_id = p_user_id for update;

  select b.grant_id into v_grant
  from public.read_grant_balances b
  where b.user_id = p_user_id and b.expires_at > now() and b.remaining > 0
  order by b.expires_at, b.granted_at
  limit 1;

  if v_grant is null then
    raise exception 'NO_READS_REMAINING' using errcode = 'P0001';
  end if;

  insert into public.read_events (user_id, grant_id)
  values (p_user_id, v_grant)
  returning id into v_event;

  return v_event;
end;
$$;

-- ---------------------------------------------------------------------
-- 9. Security: Row Level Security on everything.
--    Signed-in users can READ their own rows. Nobody writes from the
--    browser; writes happen through the functions above, the server,
--    or the dashboard.
-- ---------------------------------------------------------------------
alter table public.app_settings     enable row level security;
alter table public.profiles         enable row level security;
alter table public.read_grants      enable row level security;
alter table public.read_events      enable row level security;
alter table public.subscriptions    enable row level security;
alter table public.admin_audit_log  enable row level security;

create policy "Read own profile"       on public.profiles      for select to authenticated using (id = auth.uid());
create policy "Read own grants"        on public.read_grants   for select to authenticated using (user_id = auth.uid());
create policy "Read own read events"   on public.read_events   for select to authenticated using (user_id = auth.uid());
create policy "Read own subscription"  on public.subscriptions for select to authenticated using (user_id = auth.uid());
-- app_settings and admin_audit_log: no browser access at all

revoke all on function public.consume_read(uuid)    from public, anon, authenticated;
grant execute on function public.consume_read(uuid) to service_role;

revoke all on function public.get_my_status()       from public, anon;
grant execute on function public.get_my_status()    to authenticated;

revoke all on function public.handle_new_user()     from public, anon, authenticated;
revoke all on function public.audit_row_change()    from public, anon, authenticated;
