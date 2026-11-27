# ADR-0001: Administrative User Profile Editor

- **Status:** Accepted
- **Date:** 2026-11-26
- **Deciders:** Jim
- **Applies to:** LuClara web version (V1) and later

## Context

LuClara keeps controlling data for each user: read counts, grant batches, expiry dates, subscription status, first-visit/return state and other switches. If any of this gets corrupted (a bug, a failed webhook, a bad manual edit), the operator has to be able to **see** what's stored and **fix** it directly. Systems without that ability end up relying on fragile workarounds.

Requirements:

- View any user's profile, including all counters and switches
- Edit profile values
- Add a profile
- Delete a profile completely
- Know what changed, when and by whom
- Never store profile text that users submit for analysis (existing privacy commitment)

## Decision

### V1: Use the Supabase Dashboard Table Editor as the admin tool

No custom admin UI at launch. The Supabase dashboard already lets you view, edit, add and delete rows in every table. That covers every requirement above at zero build cost.

### Supporting design rules (built in from the start)

**1. Audit log via trigger**
A Postgres trigger on the profile and entitlement tables writes every INSERT, UPDATE and DELETE to an `admin_audit_log` table, recording the table, row ID, the old and new values (JSON), a timestamp and the acting role. This covers both app-made and dashboard-made changes. The log only ever gets new entries; nothing in it is edited.

**2. Ledger, not counters**
Reads are recorded as individual rows (`read_events`: user ID, timestamp, grant batch ID). They contain **no profile text**. Read grants are also rows (`read_grants`: user ID, quantity, grant date, expiry date, source). The remaining reads balance is **derived** (grants minus reads used, excluding expired grants), not stored. A balance that looks wrong gets recalculated, not guessed at. This also enforces the 6-month expiry rule.

**3. Billing is owned by the merchant of record**
Subscription status is written **only** by the merchant-of-record webhook handler. It is never edited by hand in Supabase, because a manual edit would be overwritten or cause a mismatch with the payment service. Refunds, cancellations and plan changes are made in the payment service's dashboard, and its webhooks update the database.

**4. Single-action deletion**
Every user-data table references `auth.users(id)` with `ON DELETE CASCADE`. Deleting the user in Supabase (Authentication → Users) removes all of that user's data in one step. This also handles account-deletion requests.

**5. Admin account security**
Two-factor sign-in is enabled on the Supabase account before launch. The service-role key is never sent to the browser.

### Later: custom admin page (deferred)

Build it when the Table Editor gets too slow or clumsy for the user count. It would be a protected, admin-only page with search, readable field labels, guarded actions ("Add 3 reads," "Extend expiry") instead of raw value edits, confirmation before deleting, and an audit log view. Estimated effort is a few days.

## Consequences

**Positive**
- Full view and correction ability on day one, with no code
- The audit log answers "what changed, and was it the app or me?"
- Balances can always be rebuilt from the ledger, so a corrupted counter can't happen
- One clean delete path, ready for privacy requests

**Negative / risks**
- The Table Editor has no undo and no input checking, so careless edits are possible. The audit log gives the old values back. Use it as an operator-only tool.
- The ledger adds two tables and a balance query compared with a simple counter. Small cost, and it's required anyway for the 6-month expiry.
- An operator could still hand-edit subscription fields. This is mitigated by the rule above, and could later be enforced with a database permission rule.

## Alternatives considered

| Option | Why not (for V1) |
|---|---|
| Custom admin UI at launch | Days of work before there are users to administer |
| Third-party admin panel tools | Another vendor, account and attack surface for little gain |
| Stored counters only | Can't be checked or rebuilt when they go wrong |
| No admin ability, fix via SQL | Possible, but slow and error-prone under pressure |
