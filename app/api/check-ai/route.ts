import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@/lib/supabase/server";
import { anthropic } from "@/lib/clarity/engine";

// GET /api/check-ai: test copies only (never the live site), signed in only.
// Tells you whether the AI key this build is using works, and shows just
// enough of it (first 10 and last 4 characters) to match it against the
// key list in the Anthropic console. Never shows the whole key.
export async function GET() {
  if (process.env.VERCEL_ENV === "production") return new Response("Not found", { status: 404 });

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return Response.json({ error: "Sign in first." }, { status: 401 });

  const key = process.env.ANTHROPIC_API_KEY?.trim() ?? "";
  const about = {
    keyPresent: key.length > 0,
    keyStartsWith: key.slice(0, 10),
    keyEndsWith: key.slice(-4),
    keyLength: key.length,
    builtFromCommit: (process.env.VERCEL_GIT_COMMIT_SHA ?? "").slice(0, 7),
  };
  if (!key) return Response.json({ ...about, result: "No ANTHROPIC_API_KEY in this build." });

  try {
    await anthropic().models.list({ limit: 1 });
    return Response.json({ ...about, result: "OK: Anthropic accepts this key." });
  } catch (err) {
    const status = err instanceof Anthropic.APIError ? err.status : undefined;
    const message = err instanceof Error ? err.message : "unknown error";
    return Response.json({ ...about, result: `FAILED (${status ?? "no status"}): ${message}` });
  }
}
