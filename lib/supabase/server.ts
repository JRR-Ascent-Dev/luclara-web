import "server-only";

import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, assertSupabaseEnv } from "./env";

// Supabase client for Server Components and Route Handlers.
// Create a new one per request; never share it between requests.
export async function createClient() {
  // Read cookies first: it marks the page as per-request, so the build never
  // tries to pre-render it and never needs the Supabase settings.
  const cookieStore = await cookies();
  assertSupabaseEnv();

  return createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Called from a Server Component, where cookies are read-only.
          // Safe to ignore: proxy.ts refreshes the session on every request.
        }
      },
    },
  });
}

export type MyStatus = {
  reads_remaining: number;
  has_read_before: boolean;
  subscription_status: string | null;
};
