import { NextResponse } from "next/server";

import { auth } from "@/lib/auth/server";
import { getDatabase } from "@/lib/server/database";
import { errorResponse, json, optionsResponse } from "@/lib/server/flutter-cors";
import { signedInUserId } from "@/lib/server/flutter-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function OPTIONS(request: Request) {
  return optionsResponse(request);
}

export async function GET() {
  try {
    const { data: session, error } = await auth.getSession();
    if (error) throw error;

    return NextResponse.json(
      { user: session?.user ?? null },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Could not check the account session.", error);
    return NextResponse.json(
      { error: "Could not check your account. Please try again." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}

/**
 * Every table that stores something about one signed-in user, keyed by the
 * Neon Auth user id. Order matters only where a foreign key points at another
 * table: children first. Table and column names are constants (never user
 * input), so they are safe to interpolate.
 *
 * Source of truth: website/db/*.sql. Optional tables (added by later
 * migrations) are skipped if the database does not have them yet.
 */
const USER_DATA: ReadonlyArray<{ table: string; column: string }> = [
  { table: "public.notification_deliveries", column: "user_id" },
  { table: "public.notifications", column: "user_id" },
  { table: "public.notification_preferences", column: "user_id" },
  { table: "public.user_devices", column: "user_id" },
  { table: "public.push_subscriptions", column: "user_id" },
  { table: "public.fcm_tokens", column: "user_id" },
  { table: "public.announcement_reads", column: "user_id" },
  { table: "public.tutor_bookmarks", column: "user_id" },
  { table: "public.tutor_history", column: "user_id" },
  { table: "public.playground_snippets", column: "user_id" },
  { table: "public.account_preferences", column: "user_id" },
  { table: "public.course_progress_events", column: "user_id" },
  { table: "public.course_progress", column: "user_id" },
  // Profile row (email, display name). parent_learner rows cascade from it.
  { table: "public.app_users", column: "user_id" },
];

/** Postgres "undefined_table": an optional migration was never applied. */
const isMissingTable = (error: unknown) =>
  typeof error === "object" &&
  error !== null &&
  (error as { code?: unknown }).code === "42P01";

/**
 * Removes the Neon Auth login (name, email, password hash, guardian email
 * metadata) through the same handler the site already uses at /api/auth/*,
 * so cookie and origin handling are identical to a normal sign-in call.
 *
 * Returns false (and logs why) when Neon Auth refuses, for example when
 * "delete user" is not enabled for the Neon Auth project. The caller reports
 * that honestly instead of claiming the login was removed.
 */
async function deleteLogin(request: Request): Promise<boolean> {
  try {
    const base = process.env.NEON_AUTH_BASE_URL?.trim();
    if (!base) return false;
    const headers = new Headers({
      "content-type": "application/json",
      origin: new URL(base).origin,
    });
    const cookie = request.headers.get("cookie");
    if (cookie) headers.set("cookie", cookie);

    const handlers = auth.handler() as unknown as {
      POST: (
        req: Request,
        ctx: { params: Promise<{ path: string[] }> },
      ) => Promise<Response>;
    };
    const response = await handlers.POST(
      new Request(new URL("/api/auth/delete-user", request.url), {
        method: "POST",
        headers,
        body: "{}",
      }),
      { params: Promise.resolve({ path: ["delete-user"] }) },
    );
    if (!response.ok) {
      console.error(
        "Neon Auth refused delete-user (%s): %s",
        response.status,
        await response.text().catch(() => ""),
      );
    }
    return response.ok;
  } catch (error) {
    console.error("Neon Auth delete-user failed.", error);
    return false;
  }
}

/**
 * Google Play account-deletion requirement: a signed-in user can delete their
 * account and the data tied to it, from the app and from the web.
 *
 * The user id comes only from the verified session, never from the request.
 * The body must confirm intent so a stray request cannot wipe an account.
 *
 * Needs migration db/015_account_deletion.sql: the runtime role was only
 * granted SELECT/INSERT/UPDATE on several of these tables.
 */
export async function DELETE(request: Request) {
  let body: { confirm?: unknown } = {};
  try {
    body = await request.json();
  } catch {
    return errorResponse(request, "invalid_json", 400);
  }
  if (body.confirm !== "DELETE") {
    return errorResponse(request, "confirmation_required", 400);
  }

  try {
    const userId = await signedInUserId();
    if (!userId) return errorResponse(request, "unauthorized", 401);

    const sql = getDatabase();
    const skipped: string[] = [];

    for (const { table, column } of USER_DATA) {
      try {
        await sql.query(`DELETE FROM ${table} WHERE ${column} = $1`, [userId]);
      } catch (error) {
        if (isMissingTable(error)) {
          skipped.push(table);
          continue;
        }
        // A permission or connection error must NOT look like success.
        throw error;
      }
    }

    // Safety reports about AI answers stay (moderation needs them) but are
    // detached from the deleted account.
    try {
      await sql.query(
        `UPDATE public.tutor_reports SET user_id = NULL WHERE user_id = $1`,
        [userId],
      );
    } catch (error) {
      if (!isMissingTable(error)) throw error;
    }

    // The website leaderboard row is keyed 'web:<auth user id>'. Entries made
    // by the app are keyed by an anonymous device reference that is public on
    // the board, so they are removed on request by email, never by this route.
    try {
      await sql.query(`DELETE FROM public.leaderboard_entries WHERE id = $1`, [
        `web:${userId}`,
      ]);
    } catch (error) {
      if (!isMissingTable(error)) throw error;
    }

    // Last, because it ends the session that authorised everything above.
    const loginDeleted = await deleteLogin(request);

    return json(request, {
      ok: true,
      dataDeleted: true,
      loginDeleted,
      skippedTables: skipped,
    });
  } catch (error) {
    console.error("Could not delete the account.", error);
    return errorResponse(request, "deletion_unavailable", 503);
  }
}
