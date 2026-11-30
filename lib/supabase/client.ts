"use client";

import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "./env";

// Supabase client for use in the browser (sign-up, sign-in forms).
// If the build is missing its Supabase settings, don't throw: a throw here
// left the sign-in button stuck on "Pouring your coffee…". Instead every call
// fails quickly and the form shows its friendly "something went sideways".
export function createClient() {
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
    console.error(
      "LuClara: Supabase settings missing from this build. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY for this environment, then redeploy.",
    );
    return createBrowserClient("https://supabase-not-configured.invalid", "missing");
  }
  return createBrowserClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
}
