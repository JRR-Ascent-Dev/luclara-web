# Changelog

All notable changes to LuClara are recorded here.
Format: [Keep a Changelog](https://keepachangelog.com/). Versioning: semantic (MAJOR.MINOR.PATCH).

## [Unreleased]

### Added: the front door (Milestone 4b, first build)
- Landing page at `/` (hero version C) and `/half-blind` (version D) for the A/B test
- A no-account demo: Dave's made-up profile, "Slide it across the table", her read and her voice
- Plain-language Privacy and short Terms pages (full text after attorney review)

### Changed: her reads (prompt 2026-12-12.1, tuning notes #13 to #16)
- Flirty lines read by degree: playful is a light touch, forward is a Pause Point and the user's call, sex front and center is a Go-Slow Signal about the text. Never moralizing
- Her reviewer no longer mistakes flirting for "sex" (R1) or a quoted "you'll be safe" for a safety promise (R7)
- Every read names the feel of the profile with its evidence and looks for the small human details; never "boring" or "generic"
- "Worth a conversation" needs evidence in the profile's own words; she names the user's likely doubt on plain profiles, and sometimes reminds them it's a couple of minutes, like a chat at a party back in the day
- Relationship status: an unstated or separated status gets a calm "where things stand" Pause Point (about the present, never the person). Widowed and divorced stay context only
- Thin profiles: a kind "plenty of good men aren't writers" line, matched to pronouns, and easy, concrete Conversation Starters
- "How this lines up" shows at most 4 items; "Be the spark" joins her courage lines

### Added (Dec 10, 2026)
- "There you go. Easy peasy, lemon squeezy!" plays the moment someone taps "Slide it across the table," then her thinking lines at about 4.5 and 15 seconds (clip A0033)

### Changed (Dec 12, 2026)
- The line under her name is now "Search smarter, not harder. I'll help you spot the good ones."

### Changed (Dec 11, 2026)
- "Be the spark." is bold terracotta, and the line under her name is larger and darker
- Bright Spots, Pause Points and Go-Slow Signals headings are bolder and colored to match their boxes (green, brownish orange, red), so the meaning shows at a glance
- Her voice while she reads: each line waits for the one before it to finish (no stacking or cutting off), the words beside her face match what she's saying, and her first clips are fetched ahead so they start without a lag
- "How this lines up with you" is now "How she / he / they line(s) up with you", from the profile details

### Changed (Dec 10, 2026)
- Her greeting ("Back again? Pull up a chair.") shows only until the first read of the visit, so it no longer sits above a finished read. Her face stays at the top of every screen: "Here's My Read" beside it on the read, her thinking lines beside it (leaning in) while she reads, and "Who's next? Slide it over." when the user comes back for another
- The line under her name is now "Be the spark. I'll help you find the words." (was "You've got to make contact before you can connect.", which stays one of her courage lines)
- "LuClara Cues" is now "Conversation Starters" (subtitle: "Easy ways to say hello, and things I'd ask over coffee"). First-time viewers didn't know what "Cues" meant
- "On a tablet or phone? Here's how to copy" now looks like a button
- If the output review trims a read too thin to stand on its own, she takes one more look (when there's time) instead of showing "something went sideways"
- If a read fails on our end within the first 45 seconds, the page quietly tries once more while she keeps "reading," so the user doesn't have to tap again
- Each AI call now gets up to three tries with a short pause between them (honoring the service's "try again in N seconds"), and a reply that arrives cut off or garbled is retried too
- Long profiles: the main read gets room for a longer write-up (4,000 tokens, up from 2,500) and more time (up to 70 s per try, a 105 s budget, Vercel limit 120 s). Failures log how long the read had run
- Reliability log (migration 0005): counts of hiccups she recovered from and the rare ones she didn't, by kind. Counts only, never profile text

### Added (her voice, Milestone 4 part 2, Dec 9, 2026)
- LuClara speaks: first-visit introduction (including that she's an AI), return greetings matching the words on screen, a thinking-out-loud line as she starts reading, her spoken overall feel ("she's / he's / they're worth a conversation", "proceed with curiosity", "go slow"), paste checks and the "sideways" line
- Sound: On / Off switch beside the reads count, remembered on each device; turning it off stops her mid-sentence
- "Hear her" buttons beside the overall feel and the sign-off, and beside the greeting when the browser holds sound until the first tap
- 32 mastered clips in `public/audio/` (voice "Sarah", ElevenLabs paid plan), listed in `lib/luclara/clips.ts`

### Added (screenshots, Dec 8, 2026)
- "Or add a screenshot" under the paste box: up to 4 screenshots for a long profile. The browser shrinks them, LuClara reads only the profile's words (photos ignored, never described), and the text lands in the paste box for the user to check before asking for a read. Reading screenshots doesn't use up a read; images are never stored or logged
- New endpoint `/api/screenshot-text` (signed-in users with reads left only)

### Added ("What matters to me", Dec 5, 2026)
- New page, What matters to me: the user taps who they are, what they're looking for, up to 5 things that matter most, their weekends, and their own soft Pause Points. All buttons, all optional, editable or clearable anytime
- Every read now includes "How this lines up with you" when the user has filled it in (the engine already supported it)
- Link from the kitchen table, with a gentle nudge until it's filled in
- Migration 0004: `what_matters` table (one row per user, server access only, deleted with the account)

### Changed (tuning pass 1, prompt version 2026-12-03.1, pending review)
- Her philosophy and outlook open the prompt (tuning notes 3, 10)
- "Your move": one small next step in every read, with optional courage lines and the choice handed back to the user (note 9)
- Stated deal-breakers, including politics and religion, always reported neutrally; strict political neutrality; output check no longer drops neutral reports (note 4)
- Stated values go to Cues, never Pause Points (note 7); short profiles get shorter reads (note 8)
- Specificity as clarity, firm must-haves, lifestyle both sides, sharing-a-life Cue, snippets, other languages (notes 1, 2, 5, 6, 12)
- Paste check for more than one profile (no read used), and never reading two people as one person's contradictions (note 11)
- Time budget: a read always finishes inside Vercel's limit, so a slow read ends with a message and a refund (note 11)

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
