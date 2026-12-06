import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isEmpty, sanitizeWhatMatters, toRow } from "@/lib/luclara/what-matters";

async function signedInUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims?.sub as string | undefined;
}

// PUT /api/what-matters: save the user's choices (replaces what was there)
export async function PUT(request: Request) {
  const userId = await signedInUser();
  if (!userId) return Response.json({ ok: false }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  const w = sanitizeWhatMatters(body);
  const admin = createAdminClient();

  // Nothing chosen = nothing kept
  const { error } = isEmpty(w)
    ? await admin.from("what_matters").delete().eq("user_id", userId)
    : await admin
        .from("what_matters")
        .upsert({ user_id: userId, ...toRow(w), updated_at: new Date().toISOString() });

  if (error) {
    console.error("what_matters save failed:", error.message);
    return Response.json({ ok: false }, { status: 500 });
  }
  return Response.json({ ok: true });
}

// DELETE /api/what-matters: forget all of it
export async function DELETE() {
  const userId = await signedInUser();
  if (!userId) return Response.json({ ok: false }, { status: 401 });
  const { error } = await createAdminClient().from("what_matters").delete().eq("user_id", userId);
  if (error) {
    console.error("what_matters delete failed:", error.message);
    return Response.json({ ok: false }, { status: 500 });
  }
  return Response.json({ ok: true });
}
