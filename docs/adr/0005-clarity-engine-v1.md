# ADR-0005: Clarity Engine V1 Implementation

- **Status:** Accepted
- **Date:** 2026-11-30
- **Deciders:** Jim
- **Implements:** Here's My Read (Results Structure), Persona and Character, Protected-Trait Guardrails, UI Guidelines, Kitchen Table criterion, Pattern Library

## Context

Milestone 3 turns the spec into a working read: paste a profile, slide it across the table, get "Here's My Read." The original v1.0 Clarity Engine spec could not be found; the ADRs and the Pattern Library supersede it (the Spec Index says the ADR wins on any conflict), so the engine is built from them.

## Decision

### Flow (one read)

1. **Sign-in and reads check.** No reads left → stop before any AI cost.
2. **App clutter stripped** ("Like", "Message", "Report", photo counts).
3. **Short-paste check** (under `short_paste_words`, default 40, editable in `app_settings`). Asks "Did the whole profile come through?" No read used.
4. **Guardrail layer 1, pre-filter** (small model): replaces incidental protected traits with `[personal detail removed]`, keeps stated values, flags cut-off pastes and non-profiles. A keyword list runs after it as a backup net. Cut-off and not-a-profile answers use no read.
5. **One read is used** (`consume_read`), before the main call, so two browser tabs can't both spend the last one.
6. **Guardrail layer 2 + the read** (main model, structured output). The prompt is in `lib/clarity/prompt.ts`, versioned by `PROMPT_VERSION`.
7. **Guardrail layer 3, output check:** a banned-words scan plus a small-model review of every line. Failing lines are **dropped** (not rewritten). If the read can't stand on its own afterward, the user gets the "something went sideways" message.
8. **Any failure in 6–7 gives the read back.** A problem on our end never costs the user.
9. **Layer 5, paper trail:** `guardrail_events` records date, layer, rule ID and prompt version. Never the profile text, never the user.

### Models

Main read: `claude-sonnet-5-5`. Pre-filter and output check: `claude-haiku-5-5`. Both are Vercel settings (`CLARITY_MODEL`, `CLARITY_SMALL_MODEL`) so they change without code, and per the Persona ADR they change only after the test set passes.

### Spec conflicts resolved

| Conflict | Resolution |
| --- | --- |
| Kitchen Table labels list "Green flags / Red flags" rows; Persona ADR bans "red flags" | Persona ADR vocabulary on screen (Bright Spots, Pause Points, Go-Slow Signals, LuClara Cues), each with a plain label underneath |
| Kitchen Table "Here's what I see" vs. Results ADR "Here's My Read" heading | "Here's My Read" (Results ADR, the more specific document) |
| Results ADR: overall feel can be "Go slow" without signals | Code enforces it: any Go-Slow Signal means "Go slow"; no signals means it can't be "Go slow" |

### Big Sis Tips

The short-profile tip whenever the engine says the profile is short. Otherwise every second read, working through the tip bank in order, so nobody sees a repeat until they've seen them all.

## Not in this milestone

- **"What matters to me" profile:** the engine and prompt accept it (the "How this lines up with you" section appears when it's present). The form to collect and store it shipped Dec 5, 2026 (migration 0004, `/what-matters`).
- **Education fields:** dropped (Jim, Dec 1, 2026: no real utility). Not collected on either side; the Pattern Library's education row is retired.
- **Layer 4, the test set:** 25–30 synthetic profiles, run before launch and before any prompt or model change.
- Save, print, "Was this read helpful?", audio: later milestones.

## Consequences

- Three AI calls per read: a few extra seconds and a fraction of a cent, as the Guardrails ADR expected. The screen shows rotating "reading" lines meanwhile.
- Dropping (rather than rewriting) flagged lines keeps the check simple and predictable; a read may occasionally come back a little shorter.

## Decisions after acceptance

- **2026-12-01:** education dropped (see above). Free trial stays at **3 reads** (`app_settings.free_trial_reads`); the Spec Index's "2 free reads" is updated to match.
