"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getAdminSession, requireAdmin } from "../../../lib/admin-auth";
import { db } from "../../../lib/db";

// Mirrors lib/server/leaderboard.ts: 18 steps, each worth at most 100 points.
const MAX_STEPS = 18;
const MAX_NAME = 40;
const ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;
const MANAGED_PREFIX = "managed:";

function cleanName(value) {
  const name = String(value ?? "")
    .replace(/[\u0000-\u001f\u007f<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return name.length >= 2 ? name.slice(0, MAX_NAME) : "";
}

async function audit(action, entityId, metadata) {
  try {
    const session = await getAdminSession();
    await db()`
      insert into audit_log (actor_user_id, action, entity_type, entity_id, metadata)
      values (${session?.email ?? "admin"}, ${action}, 'leaderboard', ${entityId},
              ${JSON.stringify(metadata ?? {})}::jsonb)`;
  } catch (error) {
    // Auditing must never block the action itself.
    console.error("Could not write the audit log.", error?.message ?? error);
  }
}

function refreshPublicPages() {
  try {
    revalidatePath("/leaderboard");
    revalidatePath("/");
  } catch {
    /* pages that do not exist are fine */
  }
}

/**
 * Publish (or refresh) the selected learners on the public leaderboard.
 *
 * Scores are ALWAYS recomputed here from course_progress. The form only says
 * WHICH learners and WHAT display name; it can never set a score. No photo is
 * ever published (avatar_data is cleared), so the site shows the generated
 * default picture.
 */
export async function publishSelected(formData) {
  await requireAdmin();
  const sql = db();

  const ids = [...new Set(formData.getAll("select").map(String))]
    .filter((id) => ID_PATTERN.test(id))
    .slice(0, 100);
  if (ids.length === 0) redirect("/console/rankings?error=none");

  let published = 0;
  for (const userId of ids) {
    const name = cleanName(formData.get(`name:${userId}`));
    if (!name) continue;

    const [totals] = await sql`
      select count(*)::int as steps, coalesce(sum(best_score), 0)::int as score
      from course_progress where user_id = ${userId}`;
    const steps = Math.min(Number(totals?.steps) || 0, MAX_STEPS);
    if (steps === 0) continue;
    const score = Math.min(Number(totals?.score) || 0, steps * 100);

    await sql`
      insert into leaderboard_entries
        (id, display_name, avatar_data, steps_completed, practices_completed,
         score_total, source, updated_at)
      values (${MANAGED_PREFIX + userId}, ${name}, null, ${steps}, 0, ${score}, 'web', now())
      on conflict (id) do update set
        display_name = excluded.display_name,
        avatar_data = null,
        steps_completed = excluded.steps_completed,
        score_total = excluded.score_total,
        updated_at = now()`;
    await audit("ranking.publish", MANAGED_PREFIX + userId, { name, steps, score });
    published += 1;
  }

  refreshPublicPages();
  revalidatePath("/console/rankings");
  redirect(`/console/rankings?published=${published}`);
}

/** Re-read the latest scores for everyone you have already published. */
export async function refreshPublished() {
  await requireAdmin();
  const sql = db();

  const rows = await sql`
    select id from leaderboard_entries where id like ${MANAGED_PREFIX + "%"}`;
  let refreshed = 0;
  for (const { id } of rows) {
    const userId = String(id).slice(MANAGED_PREFIX.length);
    const [totals] = await sql`
      select count(*)::int as steps, coalesce(sum(best_score), 0)::int as score
      from course_progress where user_id = ${userId}`;
    const steps = Math.min(Number(totals?.steps) || 0, MAX_STEPS);
    if (steps === 0) continue;
    const score = Math.min(Number(totals?.score) || 0, steps * 100);
    await sql`
      update leaderboard_entries
      set steps_completed = ${steps}, score_total = ${score}, updated_at = now()
      where id = ${id}`;
    refreshed += 1;
  }

  await audit("ranking.refresh", "managed:*", { refreshed });
  refreshPublicPages();
  revalidatePath("/console/rankings");
  redirect(`/console/rankings?refreshed=${refreshed}`);
}

/** Take one entry (managed or legacy) off the public board. */
export async function unpublishEntry(formData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!/^[A-Za-z0-9:_-]{1,200}$/.test(id)) redirect("/console/rankings?error=bad");

  await db()`delete from leaderboard_entries where id = ${id}`;
  await audit("ranking.unpublish", id, {});
  refreshPublicPages();
  revalidatePath("/console/rankings");
  redirect("/console/rankings?unpublished=1");
}

/**
 * Remove every entry that was NOT approved here: old automatic uploads from
 * the app ('app:...') and the website ('web:...'), which may include learner
 * photos. Entries published from the console ('managed:...') are kept.
 */
export async function clearAutomaticEntries() {
  await requireAdmin();
  const removed = await db()`
    delete from leaderboard_entries
    where id not like ${MANAGED_PREFIX + "%"}
    returning id`;
  await audit("ranking.clear_automatic", "non-managed", { removed: removed.length });
  refreshPublicPages();
  revalidatePath("/console/rankings");
  redirect(`/console/rankings?cleared=${removed.length}`);
}
