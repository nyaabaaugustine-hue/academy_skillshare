import { NextResponse } from "next/server";

import { adminNotificationEmail, emailConfigured, sendEmail } from "@/lib/email";
import { getFlutterAppOrigin } from "@/lib/flutter-app-origin";

/**
 * Receives "report this answer" submissions from the Android app's AI tutor.
 *
 * Google Play's AI-Generated Content policy requires an in-app way to report or
 * flag offensive model output, and for those reports to reach the developer.
 * The app posts a structured report here; this route turns it into an email to
 * the ops inbox. Nothing is stored, and the reply text is only an excerpt.
 *
 * The Android app sends no Origin header (it is not a browser), so CORS is
 * enforced only when an Origin is present. That mirrors /api/progress.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const allowedFlutterOrigin = getFlutterAppOrigin();
const MAX_BODY_BYTES = 12 * 1024;

const REASONS = new Set([
  "Unsafe or harmful",
  "Sexual content",
  "Bullying or hate",
  "Scary or violent",
  "Wrong or misleading",
]);

// Small, process-local abuse guard. A stale map entry costs one string per IP.
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 10;
const recent = new Map<string, number[]>();

function corsHeaders(request: Request): Headers | null {
  const origin = request.headers.get("Origin");
  const headers = new Headers();
  if (!origin) return headers; // native app
  if (!allowedFlutterOrigin || origin !== allowedFlutterOrigin) return null;
  headers.set("Access-Control-Allow-Origin", allowedFlutterOrigin);
  headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  headers.set("Access-Control-Allow-Headers", "Content-Type, Accept, Authorization");
  headers.set("Access-Control-Max-Age", "600");
  headers.set("Vary", "Origin");
  return headers;
}

function json(request: Request, body: unknown, status = 200) {
  const headers = corsHeaders(request);
  if (headers === null) {
    return NextResponse.json({ error: "origin_not_allowed" }, { status: 403 });
  }
  headers.set("Cache-Control", "no-store");
  return NextResponse.json(body, { status, headers });
}

function clientKey(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for") || "";
  return forwarded.split(",")[0].trim() || "unknown";
}

function overLimit(key: string) {
  const now = Date.now();
  const stamps = (recent.get(key) || []).filter((t) => now - t < WINDOW_MS);
  if (stamps.length >= MAX_PER_WINDOW) {
    recent.set(key, stamps);
    return true;
  }
  stamps.push(now);
  recent.set(key, stamps);
  return false;
}

function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function OPTIONS(request: Request) {
  const headers = corsHeaders(request);
  if (headers === null) {
    return NextResponse.json({ error: "origin_not_allowed" }, { status: 403 });
  }
  return new NextResponse(null, { status: 204, headers });
}

export async function POST(request: Request) {
  const declared = Number(request.headers.get("content-length") || "0");
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) {
    return json(request, { error: "payload_too_large" }, 413);
  }

  let body: Record<string, unknown>;
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return json(request, { error: "invalid_body" }, 400);
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return json(request, { error: "invalid_json" }, 400);
  }

  const reason = clean(body.reason, 60);
  if (!REASONS.has(reason)) {
    return json(request, { error: "invalid_reason" }, 400);
  }
  const excerpt = clean(body.replyExcerpt, 2000);
  if (!excerpt) {
    return json(request, { error: "missing_reply" }, 400);
  }

  if (overLimit(clientKey(request))) {
    return json(request, { error: "rate_limited" }, 429);
  }

  const to = adminNotificationEmail();
  if (!emailConfigured() || !to) {
    // The app falls back to the support address when this is not 2xx.
    return json(request, { error: "reports_unavailable" }, 503);
  }

  const platform = clean(body.platform, 20) || "unknown";
  const appVersion = clean(body.appVersion, 20) || "unknown";
  const receivedAt = new Date().toISOString();

  const escaped = excerpt
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  const result = await sendEmail({
    to,
    subject: `[AI report] ${reason}`,
    text:
      `Reason: ${reason}\n` +
      `Platform: ${platform}\n` +
      `App version: ${appVersion}\n` +
      `Received: ${receivedAt}\n\n` +
      `--- reported answer excerpt ---\n${excerpt}\n`,
    html:
      `<h2 style="margin:0 0 8px">AI tutor report</h2>` +
      `<p style="margin:0 0 12px;color:#475569">A learner reported an AI tutor answer.</p>` +
      `<table style="border-collapse:collapse;margin-bottom:12px">` +
      `<tr><td style="color:#64748b;padding:2px 12px 2px 0">Reason</td><td><strong>${reason}</strong></td></tr>` +
      `<tr><td style="color:#64748b;padding:2px 12px 2px 0">Platform</td><td>${platform}</td></tr>` +
      `<tr><td style="color:#64748b;padding:2px 12px 2px 0">App version</td><td>${appVersion}</td></tr>` +
      `<tr><td style="color:#64748b;padding:2px 12px 2px 0">Received</td><td>${receivedAt}</td></tr>` +
      `</table>` +
      `<pre style="white-space:pre-wrap;font-size:13px;line-height:1.5;background:#f8fafc;padding:12px;border-radius:8px">${escaped}</pre>`,
    replyTo: "",
    tags: [{ name: "type", value: "ai_report" }],
  });

  if (!result?.ok) {
    return json(request, { error: "send_failed" }, 502);
  }

  return json(request, { ok: true }, 202);
}
