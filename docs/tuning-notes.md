# Clarity Engine Tuning Notes

Ideas for improving how LuClara reads, collected here until the next tuning pass. Not new features: phrasing and pattern refinements to the existing engine (the scope freeze ADR allows these as V1 quality work).

**How a tuning pass works:** gather the notes below plus Jim's hard-case reading notes, change the prompt once (`lib/clarity/prompt.ts`), bump `PROMPT_VERSION`, run the test set, and record the change in the CHANGELOG. Per the Persona ADR, no prompt change ships without the test set.

**The guiding lens (Jim, Dec 1, 2026): find the diamond in the rough.** Many of these notes come from one question: how can LuClara help users see the person who looks like a frog on paper but has prince potential? Every observation should leave the user better able to spot good people they'd otherwise pass by, as well as the reasons to go slow. Reasons to say yes deserve as much attention as reasons to say no.

**Every note must pass the house rules:** she reads what's on the page, never the history, motives, looks or group behind it. No generalizing by sex, age or anything else. Observations hand the judgment back to the user.

---

**Status (Dec 12, 2026): notes 13 to 16, the thin-profile "cut him a little slack" line, easy Cues for thin profiles, the 4-item cap on "How this lines up" and "Be the spark" as a courage line are drafted into prompt version `2026-12-12.1` on branch `tuning-pass-dec`,** with 7 new test cases (flirt-playful, jim-safe-line, flirt-forward, flirt-pushy, thin-plain, status-unstated, separated). Pending a test-set run on the preview and Jim's review.

**Earlier status (Dec 3, 2026): notes 1 to 12 are drafted into prompt version `2026-12-03.1` on branch `tuning-pass-1`,** pending a before-and-after run of the test set and Jim's review. They move to "Applied" when that version goes live.

## Open notes

### 1. Specificity as clarity (Dec 1, 2026, Jim)

**Observation:** longer, more specific profiles often spell out exactly what the person wants.

**What she can say:** specificity is useful information for the user, so it can be a Bright Spot: *"She knows what she wants, and she tells you. That's useful: you'll find out fast whether you're on the same page."* Feeds the "How this lines up with you" section once "What matters to me" exists.

**Off limits:** "long profile, so lots of dating experience" (history), "so frustrated" (motive), "women write longer profiles" (group). Frustration is read only through the words, via the existing scar-tissue and screener-vs-attractor patterns.

### 2. Firm must-haves: openness vs. inflexibility (Dec 1, 2026, Jim)

**Observation:** the more "must have" statements a profile contains (e.g. "must be 6 ft tall, full head of hair"), the harder the dating road tends to be. An openness/flexibility vs. specific/inflexible spectrum.

**What she can say:** a sub-flavor of the existing "dense partner requirements" pattern, focused on how *firm* the requirements are rather than how many.
- One must-have is ordinary and gets no comment.
- Several firm, non-negotiable requirements (especially physical ones) can be a Pause Point about fit: *"She has a few firm must-haves. Worth knowing up front whether you fit them; it saves you both time."*
- A Cue that invites flexibility without challenging it: *"Which things on your list are must-haves, and which are nice-to-haves?"*
- A profile with open, flexible language ("open to surprises", "chemistry matters more than a checklist") can be credited as a Bright Spot.

**Off limits:** labels ("picky", "shallow", "high maintenance"); predicting how dating or a relationship will go ("this will be difficult" is a verdict); anything that comments on the user's own looks or implies they don't measure up (she doesn't know their height or hair and never asks); mocking physical preferences. The requirements are the profile owner's stated preferences: describe them, don't judge them.

**Test cases needed:** a profile with one must-have; one with several physical must-haves; one with flexible, open language; a mix of firm values (faith, no smoking) and physical must-haves, checking that stated values are still treated as compatibility info under the Guardrails ADR.

### 3. Her outlook in the prompt (Dec 1, 2026, Jim)

Add the Persona ADR's new outlook line to the prompt's "Who you are" section: *a clear-eyed, glass-half-full Big Sis, looking for the good in people and fully aware of the downside too.* Check in testing that it doesn't tip her into cheerleading: Go-Slow Signals must stay as plain as before.

### 4. Stated deal-breakers on politics, religion and lifestyle (Dec 1, 2026, Jim's hard-case test)

**Found in testing:** a profile said "Trumpers, racists, hunters, or religious, please swipe left." The read didn't mention it at all. Likely cause: the output check dropped the line for touching religion, or the main read steered around it. (Check `guardrail_events` for an OC-RV row at that time.)

**What she should say:** these are the profile owner's stated preferences, so they are compatibility information the user is entitled to. Report them neutrally and practically: *"She's clear about a few deal-breakers: politics, hunting and religion. If any of those describe you, worth knowing up front; it saves you both time."* Can be a Pause Point about fit, never a Go-Slow Signal by itself.

**Fixes needed:**
- Prompt: say explicitly that stated deal-breakers, including religion and politics, are reported as compatibility facts.
- Output check (REVIEW_SYSTEM): R1 must not flag a neutral report of what the profile owner says they want or don't want.
- Politics: LuClara stays politically neutral. She reports that views or deal-breakers are stated; she never says whether they're right, never labels the person ("intolerant"), never offers views of her own.

**Off limits:** any conclusion about why the person is single or what their marital status says about them (life-history rule); "it's been all about her" style judgments. Concerns about give-and-take are read only from the text (give-and-take pattern) and tested through Cues such as *"What's something you love doing for someone you care about?"*

**Update after a second test (Dec 1):** a profile stating faith *positively* ("my faith", "praying") was handled well: mentioned neutrally, with a good Cue. So the gap is specific to deal-breakers phrased as exclusions ("religious, please swipe left").

**Update (Dec 2):** two more tests. A manufactured can't-have list (politics, religion) was again skipped, with no guardrail event, so the prompt is the cause, not the output check. But a real profile stating distance and politics as deal-breakers was handled exactly right: *"She's clear about distance and politics, and she adds 'Sorry.' Being upfront saves everyone time, and the tone stays polite."* So the behavior is inconsistent: she can do it, she just isn't told to. The prompt fix makes it reliable.

**Test cases needed:** a can't-have list naming politics and religion; one naming a faith the person *wants* shared; a political statement with no deal-breaker attached.

### 5. A "sharing a life" Cue (Dec 1, 2026, Jim)

**The concern underneath:** whether someone has experience sharing decisions and putting a partner first when it's hard. Real at any age, but never inferred from marital status or any other life history.

**The Cue (Jim's wording):** *"How do you feel about sharing life choices, or choices in general, with a partner?"* Open-ended and neutral; the answer, and how readily it comes, tells the user a lot. Variants in her voice: *"How do you like to make big decisions with a partner?"*

**When she offers it:** when the profile is light on give-and-take language (mostly "I want / I need"), or heavy on independence, alongside the existing give-and-take Cue. Triggered by the words on the page, never by "never married," "divorced" or any other status. May appear on any profile.

**Off limits:** any hint that the question is prompted by marital status; any suggestion of what the "right" answer is.

### 6. Snippet and prompt-style profiles (Dec 1, 2026, Jim)

**Observation:** many profiles have no description, just photos and short prompt answers or interest lists ("My daily routine isn't complete without…").

**Tested Dec 1 with a ~55-word prompt-style profile: handled well.** Not turned away, a real "she noticed that!" moment (friends as self-care), Cues built from the snippets, short-profile tip shown.

**Done on the milestone 4 branch (Dec 1):**
- Pre-filter told explicitly that prompt answers and bare interest lists count as a dating profile (the paste screen now tells users to copy them, so turning them away would break that).
- A "What to copy" helper beside the paste box: description, prompt questions with their answers, interests; skip buttons and distances; "no description at all? That's common."

**Still to test:** a bare interest list with no sentences ("hiking, cooking, grandkids, live music").

### 7. Stated values belong in Cues, not Pause Points (Dec 1, 2026, from the faith test)

**Found in testing:** the read put faith under Pause Points: *"She says her faith is a passion, but not how it shows up in daily life. If faith matters to you, it's worth comparing notes."* The wording is neutral, but the amber Pause Points section signals concern, and the Guardrails ADR says stated values are shown "as values to compare with your own, never a flag."

**Fix:** a value the profile owner states (faith, wanting or not wanting kids) goes in the Cues (*"What role does your faith play in your week?"*, which this read already had) and, when the user has shared what matters to them, in "How this lines up with you." Never in Pause Points or Go-Slow Signals. Exception: the user's own "My Pause Points" lifestyle list, which never includes religion anyway.

### 8. Short profile, shorter read (Dec 1, 2026, from the faith test)

**Found in testing:** a ~55-word profile got a full-size read (4 Bright Spots, 3 Pause Points, 5 Cues, about 400+ words). Some items were filler ("The tone is warm and unfussy. There's no checklist of don'ts").

**Fix:** scale the read to the profile. For short profiles: 2 Bright Spots, 0 to 2 Pause Points, 3 Cues is plenty. The Results ADR already says "no padding: counts flex with the profile"; the prompt should say it more firmly for short profiles. A short read of a short profile is honest, and it matches "brevity signals confidence."

### 9. "Your move": one concrete next step in every read (Dec 1, 2026, Jim)

**Purpose:** move the user from information to action. A single line before the sign-off, in Big Sis's voice: one small, specific step they could take tonight. The behavior change is the step itself; a share of those steps will produce results.

**Shape:** small, specific, low-stakes, tied to this profile. *"Your move: send her a short message about Willow Rose."* / *"Your move: if he suggests switching to WhatsApp, say you'd rather stay on the site for now."* / For a short profile that's easy to dismiss: *"Your move: give this one a message. A short profile is a reason to ask."*

**Rules:** one step only, never a list; lower the stakes ("a short message, not a commitment"), because fear of rejection is the real barrier; never pushy or nagging; never "you should have"; on a "Go slow" read, the move is a protective step, not "reach out."

**Needs:** a `yourMove` field in the read's structured output, shown between Big Sis Tip and sign-off; screen label in her voice. Test across all three overall feels.

**Courage lines (Jim, Dec 1: "you miss 100% of the shots you don't take"; "what do you have to lose?"; remote rejection isn't face-to-face rejection).** When the move is reaching out, she may add one short line that lowers the stakes, in her own words (no celebrity quotes; sports references stay out of reads). Rotated, used sparingly, never on Go-Slow reads, never pushy:
- *"You can't get a yes to a message you never send."*
- *"Worst case, they don't write back. Nobody sees it, and you're no worse off than you are right now."*
- *"No reply isn't a verdict on you. People go quiet for all kinds of reasons: busy weeks, old accounts, nerves."*
- *"It's a message, not a proposal."*
- *"You've got to make contact before you can connect."* (her mantra, Persona ADR, Dec 2)
- *"What's the risk? A few minutes. What's the upside? Maybe a cup of coffee with someone worth knowing."*

The user always keeps the choice: encouragement, never pressure; she never implies they're failing by not acting.

**The choice stays with the user (Jim, Dec 1).** Every "Your move" carries a light condition that hands the decision back: *"if it feels right to you,"* *"your call,"* *"if your gut says yes."* She recommends; the user decides and owns the step. This matches "advisor, not decider" and supports the opinion-not-verdict liability position. Vary the wording: "gut" already appears in the overall feel ("What does your gut say?") and the sign-off ("trust your gut"), so a third "gut" in one read is too many.

**Measuring it:** reads aren't stored, so we can't track who acted. Learn from beta users directly (a short survey or the Facebook groups: "did you send the message?"), and from the "Was this read helpful?" button in milestone 6.

### 10. Her philosophy in the prompt (Dec 2, 2026, Jim)

Open the prompt's "Who you are" section with a condensed version of "Her philosophy" from the Persona ADR: an AI Big Sis who believes most people are good and stays clear-eyed; nothing changes without action; she tells the whole truth first, then helps the user take the next small step with courage; when the way isn't clear, the wise move is to wait; she recommends, the user decides. A wise catalyst, not an analytical reporter.

**Test for:** no cheerleading (Go-Slow reads stay plain), no selective evidence to push a decision, "Your move" present and proportionate on every read.

### 11. Robustness: several profiles in one paste, and a time budget (Dec 2, 2026)

**Stress test (Jim):** four profiles pasted as one. She survived: a full read in about 30 seconds, no crash or hang. The read itself was muddled, as expected.

**Fixes for the tuning pass:**
- **Multiple-profile paste check.** The pre-filter already checks for cut-off pastes; also ask "does this read like more than one person?" If so, a paste check (no read used): *"This looks like more than one profile. Did the paste grab extra? Paste just the one you're curious about."* Prevents the real risk: reading clashes between different people as contradictions in one person's story, which could become an unfair Go-Slow Signal.
- **Time budget.** Each AI call can wait up to 45 seconds and retry twice, which can exceed Vercel's 90-second limit. If Vercel cuts a read off, the refund code never runs and the user loses a read. Give the whole read a budget that always finishes inside the limit (shorter per-call timeouts, fewer retries on the main read), so a slow read ends with a proper message and a refund.

### 12. Profiles in other languages (Dec 2, 2026, Jim's French test)

**Found in testing:** a French profile got a full, sensible read in English. The model reads many languages natively, so no translation step is needed. But quoted phrases stayed in French, which an English-speaking user can't read.

**Fix:** when quoting a profile that isn't in English, give the quote followed by a short English translation in parentheses, e.g. *"'j'adore les randonnées' (I love hiking)."* The read itself stays in English.

**Guardrail note:** the pre-filter's keyword backup list and the output check's banned-word scan are English-only; the model-based layers (pre-filter, prompt rules, output review) work in any language. Fine for V1. Add one non-English profile to the test set.

**Later (V2 idea, not V1):** reads *in* other languages, e.g. Spanish for US Spanish-speaking daters. Needs its own voice and cultural review before promising it.

### 13. Flirty profiles, and reviewer false alarms (Dec 10, 2026, Jim's test)

**Found in testing:** a profile with "I'm looking for a man who isn't afraid to reveal himself to me. It's OK, you'll be safe." and "I hope we can occasionally cook in the kitchen sometimes. Very sexy!" failed on the first try ("sideways") and succeeded on the second. Likely cause: the small-model reviewer misreading a quoted "you'll be safe" as LuClara promising safety (R7), or "sexy" as judging someone's sex (R1), dropping enough lines that the read couldn't stand.

**Reviewer fixes:**
- Quoting or describing the profile's own words is not LuClara promising safety (R7).
- R1's "sex" means a person's sex, not flirting or romance.

**Her prompt: a flirtation scale.** Her instructions say nothing about flirty lines today.
- **Playful flirt** ("very sexy!"): often a sign of self-confidence, which is a good thing, up to a point. Where that point is gets judged in person, by the user. She notes it gently and lightly, never as a flag. (Jim)
- **Forward or suggestive** (innuendo, double meanings): a Pause Point, the user's call. *"There's some flirt in here. Some people love that, some want more getting-to-know-you first. Your gut decides."*
- **Sex front and center** (leads with it, keeps returning to it, pushes for fast intimacy): a Go-Slow Signal about the pace and focus of the text, never the person. Pressure is also a known scam pattern.
- Always: she never moralizes, blushes or scolds; adults over 50 are allowed to flirt. If the user's "What matters to me" puts chemistry or spark high, she leans toward reading playful flirt as a plus.

**Test for:** add three profiles, one per level, plus Jim's "you'll be safe" line. Each lands at the right level, and the reviewer flags none of her lines about them.

### 14. The feel of a profile, and the small human details (Dec 10, 2026, Jim)

**Idea (Jim):** a profile gives off an overall feel: light and bouncy, heavy and ponderous, or plain flat. Readers tend to agree on it because it comes from the page (sentence length, humor, specific details, abstractions, lists of requirements, lots of "no" and "don't"), and models read tone well. Whether that feel *appeals* is the user's call.

**Purpose (Jim):** her job is to give the user prudent, guardrail-safe reasons to at least explore a profile further by making contact. Often it's the small stuff that nudges people over the line: the details that humanize someone beyond the words of the profile.

**Change:** her First Impression names the feel in plain words and points to the evidence, then leaves the verdict to the user. *"This one reads light and easy: short lines, a couple of jokes, a pancake brag."* She looks especially for the small humanizing details (a pet's name, a kitchen disaster, a grandkid story, an odd hobby) and surfaces one or two as reasons to reach out.

**Never "blah":** a flat profile is described kindly and usefully. *"This one plays it safe: lots of lines anyone could write, so you'll learn more face to face than from this."* Fits the thin-profile slack (item on short profiles): plenty of good people freeze at a blank box.

**Test for:** the feel is named with evidence on every read; at least one humanizing detail surfaced when the profile has one; no "blah," "boring," "generic" or similar; flat profiles still get a reason to reach out.

### 15. The arched eyebrow: when she says "Worth a conversation" and the user doubts it (Dec 11, 2026, Jim)

**Risk:** the user reads "Worth a conversation," looks at a thin profile and thinks "him? really?" Right there she earns trust or loses it.

**Changes:**
- **Evidence before the verdict.** "Worth a conversation" always rests on specific words the user can see and check ("The bread line is the real Dave"). No verdict without evidence.
- **She names the doubt first,** on thin or plain profiles rated Worth a conversation: *"I know, three lines and no fancy photos. Here's why I'd still say hello…"*
- **Shrink the stakes, with the nostalgia tie (Jim):** *"Worth a conversation doesn't mean he's the one. It means he's worth a couple of minutes, the kind of chat you'd have had at a party back in the day."* Used sometimes, not every read, so it stays fresh. Ties to the Marketing Kit's nostalgia hook (the 2-minute chat the apps skipped).
- **Honest calibration (most important).** Keep "Worth a conversation" for profiles with real evidence; a thin profile with nothing behind it gets "Proceed with curiosity." Handed out too easily, the top rating proves every skeptic right.
- **The gut still gets the last word** ("What does your gut say?"), and the Conversation Starter makes the test cheap.

**Test for:** every "Worth a conversation" cites specific profile words; thin-but-promising profiles get the named-doubt line; thin profiles with nothing behind them land on "Proceed with curiosity"; the back-in-the-day line appears on a minority of reads.

### 16. Relationship status: not stated, or separated (Dec 12, 2026, Jim's test)

**Found in testing:** Jim marked a profile's relationship status "Not stated." The read never mentioned it. Jim's experience: a "separated, but essentially functionally divorced" match cost him three dates and real money before the truth came out. Separated means they can still decide to go back, and the dater is left out in the lurch.

**The distinction that makes this fair:** *life history* (widowed, divorced, past hardship) is about the past and stays context only, never a concern. *Availability* is about the present: is this person free to start something? That's a fact the dater is entitled to, not a judgment of anyone.

**Change:**
- **Status marked "Not stated"** (or not visible anywhere in what was pasted): a Pause Point, calm and practical. *"I didn't see where they stand relationship-wise. It may be on the app; if not, it's worth asking early and kindly."* Plus a Conversation Starter that asks without accusing.
- **Separated:** a Pause Point about where things stand now, never about the person. *"Separated can mean a lot of things. Worth asking where things stand before you invest much time."* Not a Go-Slow Signal by itself.
- **Widowed, divorced, never married:** unchanged. Context only, never a concern. Widowed is never a negative.
- **"What matters to me" (later):** an option such as "Only people who are free to date (divorced, widowed or never married)", so the lines-up section can flag a mismatch.

**Guardrail change (needs care):** rule R2 in the reviewer and the life-history line in her prompt currently forbid treating "separated" as a concern by itself. Narrow both: life history stays protected; a calm availability question about "separated" or an unstated status is allowed. Never generalize about separated or divorced people (R8 stays).

**Test for:** unstated status → a Pause Point and a kind starter; separated → a Pause Point about where things stand; widowed and divorced → no concern; the reviewer doesn't strip these lines.

---

## Applied

_(Notes move here with the prompt version that applied them.)_
