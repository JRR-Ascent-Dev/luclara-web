-- =====================================================================
-- LuClara: Migration 0003, permissions for the server's secret key
--
-- Found Dec 2, 2026: the secret key's role (service_role) had no table
-- permissions, so the server could not write the guardrail log, read
-- settings, count reads for Big Sis Tips, or give a read back after a
-- failure. Database functions (sign-up, consume_read, get_my_status) were
-- unaffected, which is why reads still worked.
--
-- service_role is used only by server code with the secret key and never
-- reaches a browser. Row Level Security still protects every table from
-- signed-in users and visitors; this changes nothing for them.
--
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run
-- =====================================================================

grant usage on schema public to service_role;

-- Existing tables and views
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

-- Tables added later get the same permissions automatically
alter default privileges in schema public
  grant select, insert, update, delete on tables to service_role;
alter default privileges in schema public
  grant usage, select on sequences to service_role;

-- Check: all three should now say true
select
  has_table_privilege('service_role', 'public.guardrail_events', 'INSERT') as can_write_log,
  has_table_privilege('service_role', 'public.app_settings', 'SELECT')    as can_read_settings,
  has_table_privilege('service_role', 'public.read_events', 'DELETE')     as can_give_reads_back;
