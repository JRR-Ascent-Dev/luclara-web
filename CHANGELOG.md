# Changelog

All notable changes to LuClara are recorded here.
Format: [Keep a Changelog](https://keepachangelog.com/). Versioning: semantic (MAJOR.MINOR.PATCH).

## [Unreleased]

### Added (2026-12-03)
- The test set (guardrail layer 4): 25 fictional profiles with expected behavior (`lib/clarity/test-set.ts`), automatic scoring (`lib/clarity/test-check.ts`), and a runner page at `/test-set` on test copies only (`app/api/test-set` refuses on the live site; uses no reads)

### Fixed (2026-12-02)
- Migration `0003_server_permissions.sql`: the server's secret key had no table permissions, so the guardrail log, settings lookup, Big Sis Tip rotation and giving back a read after a failure were all silently failing
- Guardrail log failures now appear in the Vercel log instead of failing silently

### Decided (2026-12-01)
- Education level dropped from V1 entirely (ADR-0005)
- Free trial confirmed at 3 reads

### Added (Milestone 3, 2026-11-30)
- The read: paste a profile on the kitchen table and get "Here's My Read" (`components/ReadTable.tsx`, `app/api/read/route.ts`)
- Clarity Engine prompt and structured output (`lib/clarity/prompt.ts`, version 2026-11-30.1)
- Protected-trait guardrails, layers 1, 2, 3 and 5: pre-filter, prompt rules, output check, rule-ID log (`lib/clarity/guardrails.ts`, `lib/clarity/engine.ts`)
- Paste checks (short paste, cut off, not a profile, app clutter) that never use a read; reads given back on any failure
- Optional profile details on the paste screen (from, age, marital status, children, looking for, area); processed and discarded
- Rotating "reading" lines, warm and plain labels, Big Sis Tips
- Migration `0002_clarity_engine.sql`: `guardrail_events` log and `short_paste_words` setting
- ADR-0005 Clarity Engine V1 implementation
- `docs/specs/README.md` links to the spec documents

### Fixed (2026-11-29)
- Email links (confirm, reset password) failed when opened in a different browser or device. New `/auth/confirm` route plus Supabase email templates (`docs/setup/email-templates.md`). See ADR-0004 addendum.
- Failed or expired email links now show a friendly note on the sign-in page.
- Sign-up and sign-in no longer share the "Pull up a chair" wording.

### Added (Milestone 2, 2026-11-29)
- Database schema `supabase/migrations/0001_initial_schema.sql`: settings, profiles, read ledger, subscriptions, audit log, Row Level Security
- Sign-up, sign-in, sign-out, forgot/reset password (email + password)
- `/table`: signed-in kitchen table with first-visit welcome vs. rotating return greetings, and reads remaining
- `proxy.ts`: keeps sessions fresh and protects `/table`
- LuClara voice lines in `lib/luclara/voice.ts`
- ADR-0004 Sign-in method and core data model
- `.env.example`

### Added (Milestone 1, 2026-11-28)
- Project skeleton (Next.js + TypeScript), kitchen-table placeholder home page
- ADR-0001 Administrative user profile editor
- ADR-0002 V1.0 scope freeze
- ADR-0003 Stand-in payments provider (Paddle stub)
- `docs/V2-ideas.md` parking lot
