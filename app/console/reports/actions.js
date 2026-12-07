"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getAdminSession, requireAdmin } from "../../../lib/admin-auth";
import { db } from "../../../lib/db";

const STATUSES = new Set(["open", "reviewed", "actioned"]);

/** Move one AI-answer report between open, reviewed and actioned. */
export async function setReportStatus(formData) {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const status = String(formData.get("status") ?? "");
  if (!Number.isSafeInteger(id) || id <= 0 || !STATUSES.has(status)) {
    redirect("/console/reports?error=bad");
  }

  const session = await getAdminSession();
  await db()`
    update tutor_reports
    set status = ${status},
        reviewed_at = case when ${status} = 'open' then null else now() end,
        reviewed_by = case when ${status} = 'open' then null else ${session?.email ?? "admin"} end
    where id = ${id}`;

  revalidatePath("/console/reports");
  redirect(`/console/reports?done=${status}`);
}
