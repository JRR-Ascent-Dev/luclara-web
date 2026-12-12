// LuClara's voice: the static clips (Voice Clip Script sheet; voice
// "Sarah", ElevenLabs paid plan; mastered with scripts/audio/master.py).
// File names carry a version, so a re-recorded clip gets a new name and no
// browser ever plays a stale copy. Update the version here when a clip is
// replaced.

import type { OverallFeel, ProfileDetails } from "@/lib/clarity/types";

const file = (id: string, v = "02") => `/audio/LuClara-Audio-${id}-${v}.mp3`;

export const CLIPS = {
  firstVisit: file("A0002"), // "Hi, I'm LuClara… I'm an AI, but think of me as your Big Sis… for dating profiles."
  // Return greetings, in the same order as RETURN_GREETINGS in voice.ts (word for word)
  returnGreetings: ["A0004", "A0005", "A0006", "A0007", "A0008", "A0009"].map((id) => file(id)),
  slideAcross: file("A0033"), // "There you go. Easy peasy, lemon squeezy!" (at the tap on "Slide it across the table")
  // While she reads, in the same order as LOADING_LINES
  reading: ["A0010", "A0011", "A0012", "A0013"].map((id) => file(id)),
  overallFeel: {
    worthWoman: file("A0014"),
    worthMan: file("A0015"),
    worthThey: file("A0016"),
    curiosity: file("A0017"),
    goSlow: file("A0018"),
  },
  signOff: file("A0019"),
  checkShort: file("A0024"),
  checkCutOff: file("A0025"),
  checkMultiple: file("A0026"),
  sideways: file("A0027"),
} as const;

// "Here's my overall feel: she's / he's / they're worth a conversation…"
export function overallFeelClip(feel: OverallFeel, from?: ProfileDetails["from"]) {
  if (feel === "Go slow") return CLIPS.overallFeel.goSlow;
  if (feel === "Proceed with curiosity") return CLIPS.overallFeel.curiosity;
  if (from === "woman") return CLIPS.overallFeel.worthWoman;
  if (from === "man") return CLIPS.overallFeel.worthMan;
  return CLIPS.overallFeel.worthThey;
}
