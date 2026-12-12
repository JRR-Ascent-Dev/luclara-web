// The landing-page demo: a made-up profile and her read of it, written ahead
// in her voice so the demo costs nothing per visitor (Milestone 4b).
// Dave is fictional. Keep this read in line with her current prompt: when the
// prompt changes, run Dave through the test set and refresh the wording here.

import type { Read } from "@/lib/clarity/types";

export const SAMPLE_PROFILE = {
  name: "Dave, 61",
  where: "8 miles away",
  from: "man" as const,
  text: [
    "I like travel, good food and laughing. Not great at these things. Ask me anything.",
    "Sundays I bake bread and drop a loaf at my neighbors'.",
  ],
};

export const SAMPLE_READ: Read = {
  firstImpression:
    "Okay, here's what jumped out at me: this one plays it safe up top, then hands you the real Dave in the last line. \"Sundays I bake bread and drop a loaf at my neighbors'\" says more than the rest put together. I know, three lines and no big sales pitch. Here's why I'd still say hello: he shows up for people without being asked.",
  overallFeel: "Worth a conversation",
  linesUp: [],
  brightSpots: [
    "The bread line. Baking for the neighbors every Sunday reads as steady and generous, and he doesn't brag about it.",
    "\"Not great at these things. Ask me anything.\" He's honest that writing isn't his strength, and he hands you an open door. That's an invitation, not a brush-off.",
  ],
  pausePoints: [
    "I didn't see where he stands relationship-wise. It may be on the app; if not, it's worth asking early and kindly.",
    "\"Travel, good food and laughing\" could describe almost anyone. Worth finding out what those look like for him.",
  ],
  goSlowSignals: [],
  cues: [
    "What kind of bread? I'm guessing your neighbors have a favorite.",
    "What's the best trip you've taken in the last few years?",
    "So what's your story? How long have you been back out there?",
  ],
  yourMove: "Your move: send him a short note asking about the bread, if it feels right to you.",
  bigSisTip: null,
};
