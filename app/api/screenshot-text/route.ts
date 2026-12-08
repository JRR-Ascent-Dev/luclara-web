import { createClient, type MyStatus } from "@/lib/supabase/server";
import { screenshotText, type ScreenshotImage } from "@/lib/clarity/engine";
import { SCREENSHOTS } from "@/lib/luclara/voice";

// Reading screenshots can take a little while; stay inside Vercel's limit.
export const maxDuration = 60;

const MAX_IMAGES = 4;
const MAX_BYTES_EACH = 1_500_000; // after the browser shrinks them; typically ~300 KB
const TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

type Reply = { status: "ok"; text: string } | { status: "none" | "invalid" | "error" | "no_reads"; message: string };
const reply = (body: Reply, status = 200) => Response.json(body, { status });

// POST /api/screenshot-text
// Turns profile screenshots into text for the paste box. It doesn't use up a
// read: the read happens when the user sends the text. Images are processed
// and discarded; nothing is stored or logged.
export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return reply({ status: "error", message: "Please sign in again." }, 401);

  // Only for people who can actually do a read with the result
  const { data: statusData } = await supabase.rpc("get_my_status");
  const status = statusData as MyStatus | null;
  if (!status || status.reads_remaining < 1) return reply({ status: "no_reads", message: SCREENSHOTS.noReads });

  let body: { images?: unknown };
  try {
    body = await request.json();
  } catch {
    return reply({ status: "invalid", message: SCREENSHOTS.invalid }, 400);
  }

  const list = Array.isArray(body.images) ? body.images : [];
  if (list.length < 1 || list.length > MAX_IMAGES) return reply({ status: "invalid", message: SCREENSHOTS.tooMany });

  const images: ScreenshotImage[] = [];
  for (const item of list) {
    const img = item as { mediaType?: unknown; data?: unknown };
    if (typeof img.mediaType !== "string" || !TYPES.has(img.mediaType)) {
      return reply({ status: "invalid", message: SCREENSHOTS.invalid });
    }
    if (typeof img.data !== "string" || !/^[A-Za-z0-9+/=]+$/.test(img.data)) {
      return reply({ status: "invalid", message: SCREENSHOTS.invalid });
    }
    if ((img.data.length * 3) / 4 > MAX_BYTES_EACH) return reply({ status: "invalid", message: SCREENSHOTS.tooBig });
    images.push({ mediaType: img.mediaType as ScreenshotImage["mediaType"], data: img.data });
  }

  try {
    const text = await screenshotText(images);
    if (!text) return reply({ status: "none", message: SCREENSHOTS.none });
    return reply({ status: "ok", text });
  } catch (err) {
    console.error("screenshot text failed:", err instanceof Error ? err.message : err);
    return reply({ status: "error", message: SCREENSHOTS.failed }, 500);
  }
}
