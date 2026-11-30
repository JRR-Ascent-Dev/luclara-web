import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

// Landing spot for links in LuClara's emails (confirm account, reset password).
// Uses the token in the link itself, so it works in ANY browser or device,
// not just the one that asked for the email. (See ADR-0004 addendum.)
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = safeNext(searchParams.get("next"), type);

  if (tokenHash && type) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }

  return NextResponse.redirect(`${origin}/login?error=link`);
}

// Only allow redirects within this site
function safeNext(next: string | null, type: EmailOtpType | null): string {
  if (next && next.startsWith("/") && !next.startsWith("//")) return next;
  return type === "recovery" ? "/reset-password" : "/table";
}
