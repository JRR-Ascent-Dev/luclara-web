# Changelog

All notable changes to LuClara are recorded here.
Format: [Keep a Changelog](https://keepachangelog.com/). Versioning: semantic (MAJOR.MINOR.PATCH).

## [Unreleased]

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
