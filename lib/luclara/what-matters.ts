// "What matters to me": the user's side of the read (Here's My Read ADR,
// decided Nov 17, 2026). All optional, all buttons, editable anytime.
// One list of choices used by the form, the save check and the engine.
// Stored as short codes so wording can change without touching saved data.

import type { WhatMattersToMe } from "@/lib/clarity/types";

type Options = readonly (readonly [code: string, label: string])[];

export const I_AM: Options = [
  ["woman", "A woman"],
  ["man", "A man"],
  ["unstated", "Prefer not to say"],
];

export const LOOKING_FOR: Options = [
  ["friendship", "Friendship"],
  ["dating", "Dating"],
  ["long_term", "Long-term relationship"],
  ["marriage", "Marriage"],
  ["not_sure", "Not sure yet"],
];

export const MATTERS_MOST_MAX = 5;
export const MATTERS_MOST: Options = [
  ["family", "Family"],
  ["kids", "Grandkids/kids"],
  ["faith", "Faith or spirituality"],
  ["honesty", "Honesty and communication"],
  ["openness", "Emotional openness"],
  ["kindness", "Kindness"],
  ["humor", "Humor"],
  ["conversation", "Intellectual conversation"],
  ["fitness", "Health and fitness"],
  ["travel", "Travel and adventure"],
  ["hobbies", "Shared hobbies"],
  ["finances", "Financial stability"],
  ["independence", "Independence"],
  ["pets", "Pets"],
  ["close_to_home", "Staying close to home"],
];

export const WEEKENDS: Options = [
  ["outdoorsy", "Outdoorsy"],
  ["social", "Social"],
  ["homebody", "Homebody"],
  ["traveling", "Traveling"],
  ["mix", "A mix"],
];

// Soft, never deal-breakers. Curated list only in V1: no protected traits
// or life history can be added here (Guardrails ADR).
export const MY_PAUSE_POINTS: Options = [
  ["smoking", "Smoking"],
  ["heavy_drinking", "Heavy drinking"],
  ["no_commitment", "Not looking for commitment"],
  ["relocating", "Plans to relocate far away"],
  ["young_kids", "Young children at home"],
  ["long_distance", "Long distance"],
];

// What's saved: codes only
export type WhatMattersSaved = {
  iAm?: string;
  lookingFor?: string;
  mattersMost: string[];
  weekends?: string;
  myPausePoints: string[];
};

const codes = (o: Options) => o.map(([c]) => c);
const one = (v: unknown, o: Options) => (typeof v === "string" && codes(o).includes(v) ? v : undefined);
const many = (v: unknown, o: Options, max = o.length) =>
  Array.isArray(v) ? [...new Set(v.filter((x): x is string => codes(o).includes(x)))].slice(0, max) : [];

// Accept only known choices; anything else is dropped
export function sanitizeWhatMatters(x: unknown): WhatMattersSaved {
  const d = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
  return {
    iAm: one(d.iAm, I_AM),
    lookingFor: one(d.lookingFor, LOOKING_FOR),
    mattersMost: many(d.mattersMost, MATTERS_MOST, MATTERS_MOST_MAX),
    weekends: one(d.weekends, WEEKENDS),
    myPausePoints: many(d.myPausePoints, MY_PAUSE_POINTS),
  };
}

export function isEmpty(w: WhatMattersSaved) {
  return !w.iAm && !w.lookingFor && !w.weekends && !w.mattersMost.length && !w.myPausePoints.length;
}

// Database row <-> saved shape
export type WhatMattersRow = {
  i_am: string | null;
  looking_for: string | null;
  matters_most: string[] | null;
  weekends: string | null;
  my_pause_points: string[] | null;
};

export function fromRow(r: WhatMattersRow | null): WhatMattersSaved {
  return sanitizeWhatMatters(
    r && {
      iAm: r.i_am,
      lookingFor: r.looking_for,
      mattersMost: r.matters_most,
      weekends: r.weekends,
      myPausePoints: r.my_pause_points,
    },
  );
}

export function toRow(w: WhatMattersSaved): WhatMattersRow {
  return {
    i_am: w.iAm ?? null,
    looking_for: w.lookingFor ?? null,
    matters_most: w.mattersMost,
    weekends: w.weekends ?? null,
    my_pause_points: w.myPausePoints,
  };
}

// Codes -> plain words for the Clarity Engine
const label = (code: string | undefined, o: Options) => o.find(([c]) => c === code)?.[1];

export function toEngine(w: WhatMattersSaved): WhatMattersToMe | undefined {
  if (isEmpty(w)) return undefined;
  const iAm = w.iAm === "unstated" ? undefined : label(w.iAm, I_AM);
  return {
    iAm,
    lookingFor: label(w.lookingFor, LOOKING_FOR),
    mattersMost: w.mattersMost.map((c) => label(c, MATTERS_MOST)!).filter(Boolean),
    weekends: label(w.weekends, WEEKENDS),
    myPausePoints: w.myPausePoints.map((c) => label(c, MY_PAUSE_POINTS)!).filter(Boolean),
  };
}
