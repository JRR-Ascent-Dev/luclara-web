-- Reliability log: hiccups LuClara recovered from, and the rare ones she
-- couldn't. Same table and same rule as the guardrail log: counts only,
-- never profile text, never the user.
--   SYS-RECOVERED  a call hiccuped and a quiet retry fixed it (user saw nothing)
--   SYS-RETAKE     the review trimmed a read too thin; she took one more look
--   SYS-PAGE       the page quietly re-sent a read after a failure on our end
--   SYS-BUSY       gave up: the AI service stayed busy, slow or unreachable
--   SYS-LIMIT      gave up: our account's rate limit (raise the tier)
--   SYS-FAIL       gave up: anything else
alter table public.guardrail_events drop constraint if exists guardrail_events_layer_check;
alter table public.guardrail_events
  add constraint guardrail_events_layer_check
  check (layer in ('prefilter', 'output_check', 'paste_check', 'system'));
