# LuClara: V2.0+ Ideas

V1.0 scope is frozen (see the scope freeze ADR, Nov 27, 2026). New ideas live here until V1 ships. Writing an idea down is not a commitment to build it.

**Format:** idea, date, why it might matter, notes.

---

## Queued

| # | Idea | Added | Why it might matter | Notes |
|---|---|---|---|---|
| 1 | Screenshot upload input (AI extracts the profile text) | Nov 2026 | Fixes incomplete pastes | Concern: the screenshot captures the profile photo. Add only if incomplete pastes prove to be a real problem in V1. |
| 2 | Custom admin page (search, readable fields, guarded actions, audit-log view) | Nov 26, 2026 | Faster and safer than the raw Table Editor as users grow | A few days of work. Build when the Table Editor gets clumsy. |
| 3 | LuClara remembers past reads ("How did it go with that fellow?") | Nov 26, 2026 | The warmest possible kitchen-table touch | Requires storing reads, which conflicts with the privacy promise. Needs its own risk review. |
| 4 | Commissioned, owned LuClara artwork replacing the launch "80% version" | Nov 2026 | Brand ownership, polish | Possibly by Jim's illustrator friend, once LuClara has traction. |
| 5 | Standalone mobile apps (Android first, then iOS) | Nov 2026 | Reach and app-store presence | V1 web build lays the foundations. |

## New ideas

_(add below this line)_

| # | Idea | Added | Why it might matter | Notes |
|---|---|---|---|---|
| 6 | Optional "Number of photos" field on the paste screen | Dec 1, 2026 | Many photos with few words may mean the person is telling their story through pictures. Alerts the user without judging. | Neutral context only. Jim's approved shape: "Lots of photos, not many words. Maybe they're telling their story through the pictures. What does your gut say?" Never a Pause Point or Go-Slow Signal; never a comment on looks, motive or substance ("probably shallow" is off limits); never generalized by sex. LuClara still never sees the photos. |
| 7 | Dating coach channel (B2B2C). **Decided Dec 1: parked until after launch and real results; inbound only (coaches come to us), no outreach, courting or travel.** | Dec 1, 2026 | Coaches are trusted by exactly LuClara's audience; one coach brings a steady stream of clients | Start with discovery calls with 2-3 coaches serving 50+ clients, after launch. Models, simplest first: referral codes; coach-bought quarterly plans (gift plan); NOT a coach dashboard of client reads (conflicts with the privacy promise; V3 at the earliest, consent required). Value to coach: better sessions (clients arrive with matches pre-read), more first dates to prep and debrief, scale (more clients per week), faster results and referrals, a premium "coaching + LuClara" package. Rule: LuClara never promotes coaching inside reads (independence: she has nothing to gain from your choice). Needs real use-case stories before pitching. Pricing direction (Dec 1): coaches pay, not the other way round: a coach plan of client seats sold in blocks (e.g. $50-75 per client per quarter), bundled into the coach's package; no commissions to coaches; no finder's fees from coaches inside LuClara. Proof first: a one-quarter pilot with 1-3 coaches (free seats, baseline vs. after: coach time per client, client first dates, satisfaction, quotes; measured by coach and client surveys, never from stored reads), written up as a case study. |
| 8 | "Read it to me": the whole read spoken aloud in LuClara's voice | Dec 3, 2026 | Accessibility for tired eyes; hearing her voice makes users "hear her" when reading | **V1 (Jim, Dec 3): static clips only**, at strategic moments (first-visit greeting, return greetings, sign-off, maybe one in the middle), like AOL's "You've got mail": no per-read cost, no live failure point. V2 dynamic read-back needs: a text-to-speech service (check whether Jim's perpetual-license voice tool has an API and a license for on-demand use; otherwise a cloud voice, roughly a fraction of a cent to a cent or two per read); ONE voice everywhere, so clips and read-backs match; play only on tap; reads must still work if speech fails. |
