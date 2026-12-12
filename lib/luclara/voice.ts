// LuClara's voice: lines from the Kitchen Table design criterion.
// Edit wording here; no other code needs to change.

export const FIRST_VISIT_GREETING = {
  heading: "Well, hello. Come on in and sit down.",
  body: [
    "The coffee's already poured. I'm LuClara.",
    "You've found someone's profile and you're wondering what's really behind it. Show me what they wrote, and I'll read it (twice, usually) and tell you what I see. The good, the questionable, and what I'd want to know more about.",
    "I don't know them, and I won't pretend to. But I've read a lot of these, and I'll always give it to you straight.",
  ],
};

export const RETURN_GREETINGS = [
  "Back again? Pull up a chair.",
  "There you are. Come sit.",
  "Who've we got today?",
  "Good to see you. Let's take a look.",
  "Oh, a new one? Slide it over.",
  "Sit down, sit down. Show me what they wrote.",
];

export function pick<T>(lines: readonly T[]): T {
  return lines[Math.floor(Math.random() * lines.length)];
}

// ---------------------------------------------------------------------
// The read (Kitchen Table criterion + Here's My Read ADR)
// ---------------------------------------------------------------------

// Shown while the Clarity Engine works; rotate every few seconds
export const LOADING_LINES = [
  "Reading it twice…",
  "Hmm. Interesting…",
  "Reading between the lines…",
  "Let me look at this part again…",
];

// Warm label with the plain label underneath (design rule 4)
export const LABELS = {
  pasteBox: { warm: "Show me what they wrote.", plain: "Paste profile text here" },
  getRead: { warm: "Slide it across the table", plain: "Get my read" },
  newRead: { warm: "Got another one?", plain: "Start a new read" },
  brightSpots: { warm: "Bright Spots", plain: "What I like about this one" },
  pausePoints: { warm: "Pause Points", plain: "Things that make me want to know more" },
  goSlow: { warm: "Go-Slow Signals", plain: "Take your time and keep your eyes open" },
  cues: { warm: "Conversation Starters", plain: "Easy ways to say hello, and things I'd ask over coffee" },
  yourMove: { warm: "Your move", plain: "One small next step" },
  linesUp: { warm: "How this lines up with you", plain: "Compared with what matters to you" },
};

export const READ_HEADING = "Here's My Read";
// What she says the instant someone taps "Slide it across the table" (clip A0033)
export const SLIDE_ACROSS_LINE = "There you go. Easy peasy, lemon squeezy!";
// "How this lines up with you", made personal when the profile says who wrote it
export const linesUpHeading = (from?: "woman" | "man" | "unstated") =>
  from === "woman" ? "How she lines up with you" : from === "man" ? "How he lines up with you" : "How they line up with you";
// Above the paste box after a read, when she's already said hello
export const AGAIN_HEADING = "Who's next? Slide it over.";
export const GUT_QUESTION = "What does your gut say?";
export const NO_GO_SLOW = "Nothing here that worries me.";
export const SIGN_OFF =
  "That's my read. Go slow, stay curious, trust your gut. I've got your back.";
export const AI_DISCLOSURE = "LuClara is an AI. This is her opinion, not fact.";

// Paste checks and sideways moments
export const CHECK_SHORT =
  "That looks a little short. Did the whole profile come through?";
export const CHECK_CUT_OFF =
  "It looks like this got cut off. Want to grab the rest?";
export const CHECK_MULTIPLE =
  "This looks like more than one profile. Did the paste grab extra? Paste just the one you're curious about.";
export const CHECK_YES = "Yes, that's all of it";
export const CHECK_AGAIN = "Let me paste again";
export const CHECK_ANYWAY = "Read it anyway";
export const NOT_A_PROFILE =
  "Hmm, that doesn't look like a dating profile to me. Copy what they wrote about themselves and try again. That one's on the house.";
export const NO_READS =
  "That's your free reads on the house used up. A way to keep coming by is on its way.";
export const SIDEWAYS =
  "Something went sideways on my end. Give it a minute and try again. It's not you, and it didn't use up a read.";
export const TOO_LONG =
  "That's a lot of text, more than a profile usually runs. Try pasting just what they wrote about themselves.";

// Big Sis Tips (Persona ADR): on about every second read, rotated in order.
// Framed as common experience, never a diagnosis of the user.
export const BIG_SIS_TIPS = [
  "Lots of people find their best match outside their usual 'type.' If this one has Bright Spots but isn't who you'd normally pick, maybe that's the point.",
  "A so-so photo can hide a great person. The words usually tell you more than the pictures do.",
  "Great photos are a nice start. The words, and the first coffee, tell you whether there's a story behind them.",
  "A first message that mentions something specific from their profile tends to get a warmer reply than 'Hi there.'",
  "If a first date was just okay, a second one can surprise you. Nerves fade, and people open up.",
  "Lots of people keep their search area tight. Sometimes the right person is just a little farther down the road.",
  "Everyone over 50 has a story. The ones worth knowing usually take more than a profile to tell.",
  "Dating fatigue is real. Taking a week off isn't giving up; it's recharging.",
  "A message that doesn't get answered isn't a no to you. People go quiet for all kinds of reasons: busy weeks, old accounts, nerves. You can't get a yes to a message you never send.",
  "On a first date, notice whether they ask about you. Curiosity is one of the earliest signs of give-and-take.",
  "Profile photos and ages aren't always current, for anyone. A quick video chat before meeting saves surprises on both sides.",
];

// Matched tip: shown whenever the profile is short
export const SHORT_PROFILE_TIP =
  "Plenty of good people write short profiles. Not everyone's a writer. A short profile is a reason to ask, not a reason to skip.";

// What to copy: shown beside the paste box (UI Guidelines ADR: picture-based
// per-site hints come later; this plain version works on every site)
// Always shown above "What to copy": the routine, in three steps
export const HOW_IT_WORKS = {
  heading: "Here's how this works",
  steps: [
    "Find a profile you're curious about in your dating app.",
    "Copy what they wrote, or take a screenshot. The box below shows what to copy.",
    "Paste it here and tap \"Slide it across the table.\" In about 20 seconds, I'll tell you what I see.",
  ],
  cheer: "Easy peasy, lemon squeezy!",
};

export const WHAT_TO_COPY = {
  heading: "What to copy",
  include: [
    "Their \"About me\" or description, if they wrote one",
    "Prompt questions and their answers (\"My daily routine isn't complete without…\"). Copy the question too; it tells me what they were answering.",
    "Their interests or \"things I like\" list",
  ],
  skip: "Skip the buttons, distances and photo counts. I'll ignore those anyway.",
  noBio:
    "No description at all? That's common. Copy the prompts and interests. A few words are enough for me to suggest what to talk about.",
};

// On a tablet or phone: how to copy by touch (Milestone 4)
export const TOUCH_HOW_TO = {
  summary: "On a tablet or phone? Here's how to copy",
  steps: [
    { title: "Press and hold", text: "on their words for a second, until they light up." },
    { title: "Drag the little handles", text: "at each end so the whole description is covered." },
    { title: "Tap Copy,", text: "come back here, then press and hold in the box below and tap Paste." },
  ],
  screenshot: "Easier: take a screenshot of their profile and use \"Or add a screenshot\" below.",
};

// ---------------------------------------------------------------------
// "What matters to me" (Here's My Read ADR)
// ---------------------------------------------------------------------
export const WHAT_MATTERS = {
  link: "What matters to me",
  nudge: "Tell me what matters to you and I can tailor my reads.",
  invite: "Want me to tailor these to you?",
  change: "Change what matters to me",
  shortNote: "Short profile, so I had less to compare. That's a reason to ask, not a reason to skip.",
  inviteLink: "Tap a few things. Takes a minute.",
  heading: "Tell me a little about you",
  intro: [
    "Every read gets better when I know what you're looking for. Tap whatever fits. Skip anything you like.",
    "I'll compare every profile with this and tell you how it lines up with you. You only have to do this once.",
  ],
  iAm: "I am",
  lookingFor: "Looking for",
  mattersMost: "What matters most to you? (pick up to 5)",
  weekends: "My weekends look like",
  pausePoints: "Things that give you pause",
  pausePointsHint:
    "Soft spots, not deal-breakers. If a profile touches one, I'll mention it and suggest a friendly question. You decide.",
  save: { warm: "That's me", plain: "Save" },
  saved: "Got it. I'll keep this in mind on every read.",
  saveFailed: "Something went sideways saving that. Give it a minute and try again.",
  clear: "Clear all of it",
  cleared: "All cleared. Reads will go back to being about the profile alone.",
  privacy: "This stays with your account. It's used only to tailor your reads, never shared, and you can clear it anytime.",
  back: "Back to the table",
};

// ---------------------------------------------------------------------
// Screenshots (the second way in, beside the paste box)
// ---------------------------------------------------------------------
export const SCREENSHOTS = {
  button: "Or add a screenshot",
  zone: "On a computer: click here, then press Ctrl+V to paste a screenshot, or drag a screenshot file here.",
  hint: "Long profile? Scroll, take another, and add up to 4. I only read the words: photos are ignored, and the screenshots aren't kept.",
  working: "Reading your screenshots…",
  done: "Here's what I could read. Check it over, fix anything I got wrong, then tap the button.",
  none: "I couldn't find any profile writing in that screenshot. Try one that shows their description, prompts or interests.",
  tooMany: "Up to 4 screenshots at a time, please.",
  tooBig: "That picture is too large for me. Try a regular screenshot instead.",
  invalid: "I can only read screenshots or photos (JPG, PNG or WebP).",
  failed: "Something went sideways reading that. It's not you. Try again, or copy and paste the words instead.",
  noReads: "You're out of reads for now, so I'll hold off on reading screenshots.",
};

// ---------------------------------------------------------------------
// Her mantra (Persona ADR), shown under her name at the kitchen table
// ---------------------------------------------------------------------
// Under her name at the top of the kitchen table (Jim, Dec 12). The treasure
// hunt frame: the good ones are hiding in plain sight, and she's the
// flashlight. Earlier lines ("Be the spark…", "You've got to make contact
// before you can connect") live on as her courage lines inside a read.
export const MANTRA = { lead: "Search smarter, not harder.", rest: "I'll help you spot the good ones." };

// ---------------------------------------------------------------------
// Sound (Milestone 4: her voice)
// ---------------------------------------------------------------------
export const SOUND = {
  on: "Sound: On",
  off: "Sound: Off",
  hear: "Hear her",
};
