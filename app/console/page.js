import { BookOpen, GraduationCap, Trophy, Users } from "lucide-react";

import { requireAdmin } from "../../lib/admin-auth";
import { db } from "../../lib/db";
import { PageHeader, safe } from "./lib";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { LinkButton } from "./ui/button";

export const dynamic = "force-dynamic";

function Stat({ icon: Icon, label, value, hint }) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
        <CardDescription>{label}</CardDescription>
        <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-semibold tracking-tight">{value}</div>
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  );
}

export default async function ConsoleOverviewPage() {
  await requireAdmin();
  const sql = db();

  const [courses, rankedUsers, published, learners] = await Promise.all([
    safe(
      sql`select count(*)::int as total, count(*) filter (where published)::int as live from lms_courses`,
      [{ total: 0, live: 0 }],
    ),
    safe(sql`select count(distinct user_id)::int as total from course_progress`, [{ total: 0 }]),
    safe(sql`select count(*)::int as total from leaderboard_entries`, [{ total: 0 }]),
    safe(sql`select count(*)::int as total from learners`, [{ total: 0 }]),
  ]);

  return (
    <>
      <PageHeader
        title="Overview"
        description="Manage what the website and the learning app show. Nothing is published automatically."
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Key numbers">
        <Stat
          icon={BookOpen}
          label="Courses live"
          value={`${courses[0]?.live ?? 0} / ${courses[0]?.total ?? 0}`}
          hint="Visible in the LMS and the app"
        />
        <Stat
          icon={GraduationCap}
          label="Learners with progress"
          value={rankedUsers[0]?.total ?? 0}
          hint="Signed-in accounts that finished a step"
        />
        <Stat
          icon={Trophy}
          label="Published on the leaderboard"
          value={published[0]?.total ?? 0}
          hint="Only rows you approved"
        />
        <Stat
          icon={Users}
          label="Registered learners"
          value={learners[0]?.total ?? 0}
          hint="From enrolments on the site"
        />
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Review rankings</CardTitle>
            <CardDescription>
              See who is ahead, choose how each name appears, and publish the ones you approve
              to the website.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LinkButton href="/console/rankings">Open rankings</LinkButton>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Manage courses</CardTitle>
            <CardDescription>
              Publish or hide a course and choose the homepage spotlight. Changes apply on the
              website and in the app.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LinkButton href="/console/courses" variant="outline">
              Open courses
            </LinkButton>
          </CardContent>
        </Card>
      </section>
    </>
  );
}
