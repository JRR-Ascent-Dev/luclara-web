-- =====================================================================
-- LuClara: Migration 0004, "What matters to me"
--
-- The user's own short profile (Here's My Read ADR, Nov 17, 2026): who
-- they are, what they're looking for, what matters most, weekends, and
-- their own soft Pause Points. Every read weighs a profile against it.
--
-- Privacy: this is the user's own data. One row per user, used only to
-- tailor their reads, never sold or shared. Deleted when they clear it,
-- and automatically when their account is deleted. Choices are short
-- codes from a fixed list; there are no free-text fields.
--
-- Access: server code only (secret key). Row Level Security is on with
-- no policies, so browsers can't read or write it directly.
--
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run
-- =====================================================================

create table public.what_matters (
  user_id          uuid primary key references auth.users (id) on delete cascade,
  i_am             text,
  looking_for      text,
  matters_most     text[] not null default '{}',
  weekends         text,
  my_pause_points  text[] not null default '{}',
  updated_at       timestamptz not null default now(),
  constraint matters_most_max check (cardinality(matters_most) <= 5)
);

alter table public.what_matters enable row level security;

grant select, insert, update, delete on public.what_matters to service_role;

-- Check: should say true
select has_table_privilege('service_role', 'public.what_matters', 'INSERT') as server_can_save;
