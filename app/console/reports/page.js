import { requireAdmin } from "../../../lib/admin-auth";
import { db } from "../../../lib/db";
import { PageHeader, safe } from "../lib";
import { Alert } from "../ui/alert";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { setReportStatus } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "AI reports | SkillBridge console" };

const statusBadge = {
  open: <Badge variant="destructive">Open</Badge>,
  reviewed: <Badge variant="secondary">Reviewed</Badge>,
  actioned: <Badge variant="success">Actioned</Badge>,
};

function when(value) {
  return new Date(value).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function ReportsPage({ searchParams }) {
  await requireAdmin();
  const params = (await searchParams) ?? {};
  const show = params.show === "all" ? "all" : "open";

  const rows = await safe(
    show === "all"
      ? db()`
          select id, created_at, reason, reply_excerpt, platform, app_version, status, reviewed_by
          from tutor_reports order by created_at desc limit 200`
      : db()`
          select id, created_at, reason, reply_excerpt, platform, app_version, status, reviewed_by
          from tutor_reports where status = 'open' order by created_at desc limit 200`,
    null,
  );

  return (
    <>
      <PageHeader
        title="AI answer reports"
        description="Answers learners flagged in the app. Review open reports promptly; Google Play expects unsafe AI output to be acted on."
      >
        <div className="flex gap-2 text-sm">
          <a
            href="/console/reports"
            className={show === "open" ? "font-semibold underline" : "text-muted-foreground"}
          >
            Open
          </a>
          <a
            href="/console/reports?show=all"
            className={show === "all" ? "font-semibold underline" : "text-muted-foreground"}
          >
            All
          </a>
        </div>
      </PageHeader>

      <div className="flex flex-col gap-4">
        {params.done ? <Alert variant="success">Report marked {params.done}.</Alert> : null}
        {rows === null ? (
          <Alert variant="destructive">
            Could not read reports. Run <code>db/017_tutor_reports.sql</code> in Neon, then reload.
          </Alert>
        ) : null}
        {rows !== null && rows.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              {show === "open" ? "No open reports. Nothing needs your attention." : "No reports yet."}
            </CardContent>
          </Card>
        ) : null}

        {(rows ?? []).map((row) => (
          <Card key={row.id}>
            <CardHeader className="flex-row flex-wrap items-start justify-between gap-3 space-y-0">
              <div className="flex flex-col gap-1.5">
                <CardTitle className="flex items-center gap-2">
                  {row.reason} {statusBadge[row.status]}
                </CardTitle>
                <CardDescription>
                  {when(row.created_at)} · {row.platform}
                  {row.app_version ? ` · v${row.app_version}` : ""}
                  {row.reviewed_by ? ` · by ${row.reviewed_by}` : ""}
                </CardDescription>
              </div>
              <div className="flex gap-2">
                {row.status !== "reviewed" ? (
                  <form action={setReportStatus}>
                    <input type="hidden" name="id" value={row.id} />
                    <input type="hidden" name="status" value="reviewed" />
                    <Button type="submit" variant="outline" size="sm">Mark reviewed</Button>
                  </form>
                ) : null}
                {row.status !== "actioned" ? (
                  <form action={setReportStatus}>
                    <input type="hidden" name="id" value={row.id} />
                    <input type="hidden" name="status" value="actioned" />
                    <Button type="submit" size="sm">Mark actioned</Button>
                  </form>
                ) : null}
                {row.status !== "open" ? (
                  <form action={setReportStatus}>
                    <input type="hidden" name="id" value={row.id} />
                    <input type="hidden" name="status" value="open" />
                    <Button type="submit" variant="ghost" size="sm">Reopen</Button>
                  </form>
                ) : null}
              </div>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap rounded-md bg-muted p-3 text-sm leading-relaxed">
                {row.reply_excerpt}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
