# Admin snippets

Run in Supabase: SQL Editor -> New query -> paste -> Run.

## Give yourself (or a tester) more reads

Put the account's sign-in email between the quotes. Change 25 to any number.

```sql
insert into public.read_grants (user_id, quantity, source, expires_at, note)
select id, 25, 'admin', now() + interval '6 months', 'Jim testing'
from auth.users
where email = 'EMAIL-HERE';
```

"Success. No rows returned" is normal for an insert: it worked. Refresh LuClara to see the new count. Don't re-run it to be sure; each run adds another batch (logged in the audit trail as an admin grant).

## Check recent grants for an account

```sql
select quantity, note, granted_at
from public.read_grants g
join auth.users u on u.id = g.user_id
where u.email = 'EMAIL-HERE'
order by granted_at desc
limit 3;
```


## Reliability: how often she quietly recovered (needs migration 0005)

```sql
select rule_id, count(*) from guardrail_events
where layer = 'system' and created_at > now() - interval '7 days'
group by rule_id order by count(*) desc;
```

SYS-RECOVERED, SYS-RETAKE and SYS-PAGE are hiccups the user never saw. SYS-BUSY, SYS-LIMIT and SYS-FAIL are the rare ones that reached the user. SYS-LIMIT means it's time to raise the Anthropic tier.
