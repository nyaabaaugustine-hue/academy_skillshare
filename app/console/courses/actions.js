"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getAdminSession, requireAdmin } from "../../../lib/admin-auth";
import { db } from "../../../lib/db";

function courseId(formData) {
  const id = Number(formData.get("id"));
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

async function audit(action, id, metadata) {
  try {
    const session = await getAdminSession();
    await db()`
      insert into audit_log (actor_user_id, action, entity_type, entity_id, metadata)
      values (${session?.email ?? "admin"}, ${action}, 'lms_course', ${String(id)},
              ${JSON.stringify(metadata ?? {})}::jsonb)`;
  } catch (error) {
    console.error("Could not write the audit log.", error?.message ?? error);
  }
}

function refresh() {
  try {
    revalidatePath("/");
    revalidatePath("/courses");
    revalidatePath("/lms");
  } catch {
    /* routes that do not exist are fine */
  }
  revalidatePath("/console/courses");
}

/** Show or hide a course on the website and in the learning app. */
export async function setCoursePublished(formData) {
  await requireAdmin();
  const id = courseId(formData);
  if (!id) redirect("/console/courses?error=bad");
  const publish = formData.get("publish") === "true";

  const sql = db();
  // A hidden course cannot hold the homepage spotlight.
  await sql`
    update lms_courses
    set published = ${publish},
        featured = case when ${publish} then featured else false end
    where id = ${id}`;
  await audit(publish ? "course.publish" : "course.hide", id, {});
  refresh();
  redirect(`/console/courses?done=${publish ? "published" : "hidden"}`);
}

/** Make this the single homepage-spotlight course (clears the previous one). */
export async function setCourseFeatured(formData) {
  await requireAdmin();
  const id = courseId(formData);
  if (!id) redirect("/console/courses?error=bad");

  const sql = db();
  const [course] = await sql`select published from lms_courses where id = ${id}`;
  if (!course?.published) redirect("/console/courses?error=unpublished");

  // The unique index allows one featured row, so clear the old one first.
  await sql`update lms_courses set featured = false where featured = true and id <> ${id}`;
  await sql`update lms_courses set featured = true where id = ${id}`;
  await audit("course.feature", id, {});
  refresh();
  redirect("/console/courses?done=featured");
}

export async function clearCourseFeatured() {
  await requireAdmin();
  await db()`update lms_courses set featured = false where featured = true`;
  await audit("course.unfeature", "all", {});
  refresh();
  redirect("/console/courses?done=unfeatured");
}
