import "server-only";

import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "./env";

// Server-side Supabase client with the SECRET key. It bypasses Row Level
// Security, so it is used only in server code for: using a read, giving a
// read back after a failure, and writing the guardrail log.
// Never import this from a "use client" file.
export function createAdminClient() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!SUPABASE_URL || !key) {
    throw new Error("SUPABASE_SECRET_KEY (or the Supabase URL) is not set.");
  }
  return createClient(SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
