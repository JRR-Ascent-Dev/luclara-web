-- =====================================================================
-- LuClara: Migration 0002, Clarity Engine support (Milestone 3)
-- Implements the Protected-Trait Guardrails ADR, layer 5 (paper trail)
-- and the UI Guidelines ADR short-paste threshold.
--
-- Run once in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Guardrail log: WHEN a guardrail fired, WHICH layer and rule.
--    Never the profile text, never the user. Counts only.
-- ---------------------------------------------------------------------
create table public.guardrail_events (
  id             bigint generated always as identity primary key,
  created_at     timestamptz not null default now(),
  layer          text not null check (layer in ('prefilter', 'output_check', 'paste_check')),
  rule_id        text not null,
  prompt_version text not null
);
create index guardrail_events_created_idx on public.guardrail_events (created_at desc);

alter table public.guardrail_events enable row level security;
-- No policies: no browser access. Written by the server with the secret key;
-- read from the Supabase dashboard.

-- ---------------------------------------------------------------------
-- 2. Settings
-- ---------------------------------------------------------------------
insert into public.app_settings (key, value, description) values
  ('short_paste_words', '40', 'Below this many words, LuClara asks whether the whole profile came through')
on conflict (key) do nothing;

-- Read by the server with the secret key; no browser access needed.
