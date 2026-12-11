// Shared types for the Clarity Engine and the read screen.
// The server returns these over /api/read, so a future native app can use them unchanged.

export const OVERALL_FEELS = [
  "Worth a conversation",
  "Proceed with curiosity",
  "Go slow",
] as const;
export type OverallFeel = (typeof OVERALL_FEELS)[number];

// Optional details from the paste screen (UI Guidelines ADR).
// Context only. Processed and discarded, never stored.
export type ProfileDetails = {
  from?: "woman" | "man" | "unstated";
  age?: number;
  maritalStatus?: "never_married" | "divorced" | "separated" | "widowed" | "unstated";
  hasChildren?: "yes" | "no" | "unstated";
  lookingFor?: "friendship" | "dating" | "long_term" | "unstated";
  area?: string;
};

// The user's own "What matters to me" profile (Here's My Read ADR).
// Accepted by the engine now; the form that collects it comes later.
export type WhatMattersToMe = {
  iAm?: string;
  lookingFor?: string;
  mattersMost?: string[];
  weekends?: string;
  myPausePoints?: string[];
};

export type LinesUpItem = {
  kind: "lines_up" | "worth_asking" | "different";
  text: string;
};

// "Here's My Read" (Results Structure ADR). No numeric scores anywhere.
export type Read = {
  firstImpression: string;
  overallFeel: OverallFeel;
  linesUp: LinesUpItem[];
  brightSpots: string[];
  pausePoints: string[];
  goSlowSignals: string[];
  cues: string[];
  /** One small next step (tuning note #9); null if the output check dropped it */
  yourMove: string | null;
  bigSisTip: string | null;
};

export type ReadRequest = {
  text: string;
  details?: ProfileDetails;
  // Set when the user has answered "Yes, that's all of it" to a paste check
  confirmed?: boolean;
  // Set when the page quietly re-sends after a failure on our end
  again?: boolean;
};

export type ReadResponse =
  | { status: "ok"; read: Read; readsRemaining: number; shortProfile?: boolean }
  | { status: "check"; check: "short" | "cut_off" | "multiple"; message: string }
  | { status: "no_reads"; message: string }
  | { status: "invalid"; message: string }
  | { status: "error"; message: string };
