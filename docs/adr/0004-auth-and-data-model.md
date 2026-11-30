# ADR-0004: Sign-in Method and Core Data Model

- **Status:** Accepted
- **Date:** 2026-11-29
- **Deciders:** Jim

## Context

Milestone 2 needs user accounts and the data that ADR-0001 (admin editor) and ADR-0003 (payments stub) depend on. The audience is older adults, mostly on tablets and desktop PCs.

## Decision

### Sign-in: email + password (Supabase Auth)

Familiar and widely understood. Includes:

- Sign-up with email confirmation (link → `/auth/callback` → kitchen table)
- Sign-in, sign-out
- "Forgot password?" emailed reset link → `/reset-password`
- Minimum password length: 8
- Error messages in LuClara's voice that never reveal whether an email has an account

Rejected: magic links and emailed codes (an inbox trip on every sign-in; links land in spam or open on the wrong device), and Google sign-in (more setup and screens for V1).

### Data model (`supabase/migrations/0001_initial_schema.sql`)

| Table / object | Purpose |
|---|---|
| `app_settings` | Free trial reads (default 3) and grant expiry months (default 6), editable in the Table Editor |
| `profiles` | One per user; `is_admin` flag for a future admin page |
| `read_grants` | Reads given: free trial, subscription, admin, promo, each with an expiry |
| `read_events` | Reads used. **No profile text, ever.** |
| `read_grant_balances` (view) | Remaining reads per grant, always calculated |
| `subscriptions` | Written only by the payments webhook (ADR-0003) |
| `admin_audit_log` | Every change to profiles, grants, subscriptions and settings; email addresses removed |
| `get_my_status()` | Reads remaining, first visit or not, subscription status, for the signed-in user |
| `consume_read(user)` | Uses one read from the soonest-expiring grant; server-only |

New accounts automatically get a profile and the free trial grant. Deleting a user in Supabase removes all of their data in one step.

### Security

Row Level Security on every table. Browsers can only **read their own rows**; nothing is written from the browser. `consume_read` can only be called with the server's secret key.

## Consequences

- **Positive:** Kitchen-table first-visit detection, read balances and expiry all come from the ledger. Admin fixes are traceable.
- **Known requirement before launch:** Supabase's built-in email sender only delivers to the project's own team members and has tight limits. **Custom email sending (SMTP) must be configured before public launch.** This is a V1 functional requirement (ADR-0002 exception rule), not a new feature.

## Addendum (2026-11-29): email links that work on any device

**Problem found in testing:** Supabase's default email links rely on a code stored in the browser that requested the email. When the link opened in a different browser or device (common when reading email on a phone), sign-in silently failed and the user landed on the home page.

**Fix:** Email templates now link to `/auth/confirm?token_hash=…&type=…`, which verifies the token on the server (`verifyOtp`). This works in any browser. Templates live in `docs/setup/email-templates.md`. A failed or expired link now lands on the sign-in page with a friendly explanation (`/login?error=link`).

Related wording fixes: the sign-up page heading is now "Create your account." and the sign-in button reads "Sit back down (Sign in)", so sign-up and sign-in no longer share the phrase "Pull up a chair."

`/auth/callback` is kept as a fallback for any old links.
