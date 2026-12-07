import { signedInUserId } from "@/lib/server/flutter-auth";
import { getDatabase } from "@/lib/server/database";
import { errorResponse, json, optionsResponse } from "@/lib/server/flutter-cors";
import { clientKey, rateLimit } from "@/lib/server/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * "Report this answer" from the app's AI tutor (Google Play AI-Generated
 * Content policy). The reasons must match the list in ai_tutor_screen.dart.
 *
 * Deliberately open to anyone: the app sends a Bearer header but no session
 * cookie, and a learner reporting something harmful must never be blocked by a
 * sign-in problem. The abuse floor is a per-client rate limit and tight size
 * limits. The user id is attached only if a valid session cookie is present,
 * and never read from the body.
 */
const REASONS = new Set([
  "Unsafe or harmful",
  "Sexual content",
  "Bullying or hate",
  "Scary or violent",
  "Wrong or misleading",
]);
const PLATFORMS = new Set(["android", "ios", "web"]);
const MAX_EXCERPT = 2000;

export async function OPTIONS(request: Request) {
  return optionsResponse(request);
}

export async function POST(request: Request) {
  const limit = rateLimit(`tutor-report:${clientKey(request)}`, {
    limit: 10,
    windowMs: 10 * 60 * 1000,
  });
  if (!limit.ok) return errorResponse(request, "rate_limited", 429);

  let body: {
    reason?: unknown;
    replyExcerpt?: unknown;
    platform?: unknown;
    appVersion?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return errorResponse(request, "invalid_json", 400);
  }

  const reason = typeof body.reason === "string" ? body.reason : "";
  if (!REASONS.has(reason)) return errorResponse(request, "invalid_reason", 400);

  const excerpt =
    typeof body.replyExcerpt === "string"
      ? body.replyExcerpt.replace(/\u0000/g, "").trim().slice(0, MAX_EXCERPT)
      : "";
  if (!excerpt) return errorResponse(request, "invalid_excerpt", 400);

  const platform =
    typeof body.platform === "string" && PLATFORMS.has(body.platform)
      ? body.platform
      : "unknown";
  const appVersion =
    typeof body.appVersion === "string" && /^[0-9A-Za-z.+_-]{1,20}$/.test(body.appVersion)
      ? body.appVersion
      : null;

  try {
    let userId: string | null = null;
    try {
      userId = await signedInUserId();
    } catch {
      // A broken session must not stop a safety report.
    }

    const sql = getDatabase();
    await sql`
      insert into public.tutor_reports (user_id, reason, reply_excerpt, platform, app_version)
      values (${userId}, ${reason}, ${excerpt}, ${platform}, ${appVersion})`;
    return json(request, { ok: true });
  } catch (error) {
    // The app offers an email fallback on any non-2xx answer.
    console.error("Could not store the tutor report.", error);
    return errorResponse(request, "report_unavailable", 503);
  }
}
