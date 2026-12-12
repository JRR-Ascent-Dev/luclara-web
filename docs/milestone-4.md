# Milestone 4: The Kitchen Table Experience (working list)

Collected as ideas come up; worked through after the tuning pass.

## Look and feel
- [x] LuClara's face, V8 as the beta placeholder (Dec 8): home page (large), kitchen-table welcome (medium), name bar on every page, browser and home-screen icons (small), a gentle lean while she reads. More expressions wait for the illustrator's version after the beta.
- [x] Typography: body 20px, Atkinson Hyperlegible served from our own site (Verdana fallback); serif headings kept (Dec 8)
- [x] Darker terracotta action color #9c4f2c (Dec 8)

## Paste screen
- [x] "What to copy" helper beside the paste box (Dec 1)
- [x] How to copy on a tablet or phone: folded three-step picture hint (press and hold, drag the handles, tap Copy), pointing to screenshots as the easier way (Dec 8). Copy and paste confirmed working on Jim's tablet the same day.
- [ ] Picture hints per dating site (Match, OurTime, SilverSingles), after the Match-on-tablet copy test

## Her voice (static clips only in V1)
- [ ] Iconic sign-on sting, candidate: "Coffee's on. Who caught your eye?" (Persona ADR addendum needed; audition in candidate voices)
- [x] First-visit greeting clip (names herself and says she's an AI), return greetings that match the words on screen, thinking-out-loud lines while she reads, sign-off, paste checks and the "sideways" line (Dec 9)
- [x] **Spoken overall feel (Jim, Dec 3; built Dec 9):** a small set of pre-recorded clips, chosen by the code to match each read, so she speaks her own verdict at no per-read cost:
  - "Here's my overall feel: she's / he's / they're worth a conversation. What does your gut say?"
  - "Here's my overall feel: I'd proceed with curiosity on this one. What does your gut say?"
  - "Here's my overall feel: I'd go slow with this one. What does your gut say?" (calmer delivery, no smile)
  - 5 clips in all: pronoun variants only where the wording needs them
  - Browser rules: sound may only start after the user has interacted with the page; the click on "Slide it across the table" usually counts, but always show a visible play button too. A visible mute/sound-off setting that's remembered. Reads must work perfectly with sound off.

---

# Milestone 4b: The Front Door (public pages)

Proposed Dec 3: the public pages a visitor sees before signing up, built together because they share one story.

- [x] Landing page, first build (Dec 12): one long page at `/` (hero version C, "Frustrated?") and `/half-blind` (version D, "Stop doing it half-blind") for the A/B test. Treasure-hunt frame, "Search smarter, not harder. I'll help you spot the good ones.", how it works, what you get (including "she thinks twice before she speaks"), the demo, "first three on the house, no credit card", FAQ, footer. Supersedes the older workhorse line.
- [x] Privacy (plain-language summary of what the code does) and Terms (short version) placeholders; full text after attorney review, before the paid launch
- [ ] "Fair questions" block on the landing page, just before pricing (Marketing Kit)
- [ ] FAQ page: the full Fair questions set, "What does LuClara tell me that I couldn't see for myself?", "Why does she usually encourage me to reach out?", privacy
- [ ] "Meet LuClara" / About page from her philosophy (Persona ADR): openly an AI, what she believes, what she won't do
- [ ] Pricing shown plainly (the plans themselves come in milestone 5)
- [ ] "For coaches" line with a contact email (inbound only)
- Terms of Service and Privacy Policy: placeholders here; the real text after attorney review (before launch)

## The sample demo (landing page, no sign-up)
- [x] First demo (Dec 12): Dave, one clearly fictional profile; "Slide it across the table" plays A0033 and a thinking line, then her read (written ahead in `lib/luclara/sample.ts`) with her spoken overall feel. No account, no per-visitor cost. More sample profiles later
- [ ] Wire the narration clips A0028 to A0032 once their wording is confirmed
- [ ] **Guided by her voice (Jim, Dec 3):** pre-recorded narration walks the visitor through the demo: greeting with AI disclosure, pointing out the "she noticed that" line, the spoken overall feel, and the invitation to try their own ("your first three reads are on the house"). Narration, not conversation; the user sets the pace (tap to play, no auto-advance); skip button; captions; 60 to 90 seconds of voice in all
- [ ] Refresh demo reads and narration whenever the prompt changes; write narration around the parts that change least (greeting, verdict, invitation)
- [ ] The narration doubles as the script for a 90-second marketing video
- [ ] Optional email sign-up after the demo, never before it

## Already decided elsewhere
- "Your move" and courage lines: tuning notes #9 and #10
- Audio clips in LuClara's voice (Kitchen Table criterion)

## LuClara's face for the beta (Dec 8, 2026)

- Beta placeholder: `LuClara_Graphic_V8.jpg` (Jim's choice), made with Perchance.org's AI image generator. Its terms (updated July 18, 2026, per a review; Jim to save his own dated copy) allow any use, require no attribution and claim no copyright.
- Purely AI-made images generally can't be copyrighted in the US, so V8 isn't an ownable asset. After the beta, if LuClara flies: Jim's illustrator friend draws the real LuClara, with a flat-fee, transferable copyright assignment that includes the right to modify. Ask the attorney about protecting her face as a trademark.

## Voice clip production (Dec 4, 2026)

- Tool: ElevenLabs, paid Starter plan (commercial license covers anything generated while subscribed, indefinitely). Voice: "Sarah" (stock voice; pronounces LuClara correctly). TTSMaker dropped: audible tape-style hiccups.
- Final clips must be generated while the paid plan is active. Free-plan output can never be used commercially.
- Every clip then runs through `scripts/audio/master.py` to even out loudness (-18 LUFS, plain gain, light peak limiting) and trim edges. Sarah's pauses already land near 0.5 s.
- File names: `LuClara-Audio-A0001-06.mp3` (clip ID + version). New versions get new names, so browsers never play a stale copy.
- Sarah is not exclusive to LuClara. A custom-designed voice is a possible V2 upgrade.

## Sound on/off (Jim, Dec 4, 2026; built Dec 9)

- Speaker button with a text label ("Sound: On" / "Sound: Off"), always visible near the read area, large tap target. No icon-only mystery button.
- The choice is remembered on that device, so it never has to be set twice.
- Default: On. Clips only start after the person taps something (browsers block sound before that anyway), so nobody gets surprised on page load.
- Turning sound off mid-clip stops it at once.

## A0033: "There you go. Easy peasy, lemon squeezy!" (recorded Dec 10)

- Jim: "just the right amount of fun-poking humor, kind of like 'see, I told you so.'" The written line under step 3 stays "Easy peasy, lemon squeezy!"
- Plays the instant someone taps "Slide it across the table." Sequence: A0033 at the tap (3.5 s), a thinking line at 4.5 s, a second at 15 s, then her spoken overall feel when the read appears. After a check ("read it anyway"), she goes straight to the thinking lines.
- Next clip to record: A0034.

## The guided first three (Jim, Dec 11, 2026; for 4b)

The free three are where people go from "huh, I'd have skipped him" to "she uncovers that, gotta have her." So the first three reads are a light guided tour of what she does: discovery, protection, confidence, ending on a high note right before the upgrade question.

1. **Discovery.** Before the first read: *"Start with one you'd normally scroll past, the kind with only a few lines. You might be surprised."* (Jim: get them to see what she can really reveal. "Only a few lines" points at thin profiles, where hidden good people are, rather than ones skipped for a deal-breaker she can't change.)
2. **Protection.** Before the second: *"Got one that gave you a funny feeling? Let's look together."* She never promises to catch anything; if it's fine, she says so.
3. **Confidence.** Before the third: *"Now show me one you already like. I'll help you find the words."* The natural moment to invite "What matters to me," so "How he lines up with you" shows on the profile they care about most.

Rules: one light line before each read, always skippable; ignoring the tour breaks nothing; after the third, she stops coaching. Ties to the offer: three free reads, no credit card, then plans backed by a 30-day money-back guarantee (terms for the attorney at payment setup).
