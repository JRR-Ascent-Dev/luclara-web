// LuClara's voice: lines from the Kitchen Table design criterion.
// Edit wording here; no other code needs to change.

export const FIRST_VISIT_GREETING = {
  heading: "Well, hello. Come on in and sit down.",
  body: [
    "The coffee's already poured. I'm LuClara.",
    "Here's how this works: you've found someone's profile and you're wondering what's really behind it. Copy what they wrote, paste it here, and slide it across the table. I'll read it (twice, usually) and tell you what I see. The good, the questionable, and what I'd want to know more about.",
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
