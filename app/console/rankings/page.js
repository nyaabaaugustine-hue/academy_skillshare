import { RefreshCw, ShieldAlert, Trash2 } from "lucide-react";

import { requireAdmin } from "../../../lib/admin-auth";
import { db } from "../../../lib/db";
import { PageHeader, safe } from "../lib";
import { Alert } from "../ui/alert";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import {
  clearAutomaticEntries,
  publishSelected,
  refreshPublished,
  unpublishEntry,
} from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Rankings | SkillBridge console" };

const MANAGED_PREFIX = "managed:";

/** "Ama Kwarteng" -> "Ama K." ; falls back to the email's first part. Never the full name. */
function suggestName(displayName, email) {
  const source =
    String(displayName ?? "").trim() || String(email ?? "").split("@")[0].replace(/[._-]+/g, " ");
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "Learner";
  const first = parts[0].charAt(0).toUpperCase() + parts[0].slice(1).toLowerCase();
  return parts.length > 1 ? `${first} ${parts[parts.length - 1].charAt(0).toUpperCase()}.` : first;
}

function formatDate(value) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function Notice({ params }) {
  if (params.published) {
    return <Alert variant="success">Published {params.published} learner(s) to the website.</Alert>;
  }
  if (params.refreshed) {
    return <Alert variant="success">Refreshed scores for {params.refreshed} published learner(s).</Alert>;
  }
  if (params.unpublished) return <Alert variant="success">Entry removed from the website.</Alert>;
  if (params.cleared) {
    return <Alert variant="success">Removed {params.cleared} automatic entr(ies) from the website.</Alert>;
  }
  if (params.error === "none") {
    return <Alert variant="destructive">Tick at least one learner before publishing.</Alert>;
  }
  if (params.error) return <Alert variant="destructive">That request was not valid.</Alert>;
  return null;
}

export default async function RankingsPage({ searchParams }) {
  await requireAdmin();
  const params = (await searchParams) ?? {};
  const sql = db();

  const [candidates, published] = await Promise.all([
    safe(
      sql`
        select p.user_id,
               count(*)::int as steps,
               coalesce(sum(p.best_score), 0)::int as score,
               max(p.updated_at) as last_active,
               u.display_name, u.email
        from course_progress p
        left join app_users u on u.user_id = p.user_id
        group by p.user_id, u.display_name, u.email, u.role, u.status
        having coalesce(u.role, 'LEARNER') = 'LEARNER'
           and coalesce(u.status, 'active') = 'active'
        order by score desc, steps desc, max(p.updated_at) asc
        limit 100`,
      null,
    ),
    safe(
      sql`
        select id, display_name, steps_completed, score_total, source, updated_at,
               (avatar_data is not null) as has_photo
        from leaderboard_entries
        order by score_total desc, steps_completed desc, updated_at asc
        limit 200`,
      null,
    ),
  ]);

  const publishedIds = new Set((published ?? []).map((row) => row.id));
  const legacy = (published ?? []).filter((row) => !String(row.id).startsWith(MANAGED_PREFIX));
  const managed = (published ?? []).filter((row) => String(row.id).startsWith(MANAGED_PREFIX));

  return (
    <>
      <PageHeader
        title="Rankings"
        description="Review who is ahead, then publish only the learners you approve. Scores are always recalculated from saved progress."
      />

      <div className="flex flex-col gap-6">
        <Notice params={params} />

        {candidates === null || published === null ? (
          <Alert variant="destructive">
            Could not read the ranking tables. Run <code>db/015_account_deletion.sql</code> and{" "}
            <code>db/016_manual_rankings.sql</code> in Neon, then reload.
          </Alert>
        ) : null}

        {legacy.length > 0 ? (
          <Alert variant="destructive">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="flex items-start gap-2">
                <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>
                  <strong>{legacy.length} automatic entr{legacy.length === 1 ? "y is" : "ies are"} still public.</strong>{" "}
                  These came from the old automatic uploads and may include names and photos you
                  never approved.
                </span>
              </span>
              <details>
                <summary className="inline-flex h-8 cursor-pointer items-center rounded-md border border-destructive/40 px-3 text-xs font-medium">
                  Remove them…
                </summary>
                <form action={clearAutomaticEntries} className="mt-2 flex items-center gap-2">
                  <span className="text-xs">This cannot be undone.</span>
                  <Button type="submit" variant="destructive" size="sm">
                    <Trash2 aria-hidden="true" /> Yes, remove all
                  </Button>
                </form>
              </details>
            </div>
          </Alert>
        ) : null}

        <Card>
          <CardHeader>
            <CardTitle>Candidates</CardTitle>
            <CardDescription>
              Signed-in learners ranked by total score, then steps completed, then who got there
              first. Edit the public name before publishing; real names and emails stay private to
              this screen.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={publishSelected} className="flex flex-col gap-4">
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10">
                        <span className="sr-only">Select</span>
                      </TableHead>
                      <TableHead className="w-12">#</TableHead>
                      <TableHead>Learner (private)</TableHead>
                      <TableHead>Public name</TableHead>
                      <TableHead className="text-right">Steps</TableHead>
                      <TableHead className="text-right">Score</TableHead>
                      <TableHead>Last active</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(candidates ?? []).length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="py-10 text-center text-muted-foreground">
                          No learners have saved progress yet.
                        </TableCell>
                      </TableRow>
                    ) : (
                      candidates.map((row, index) => {
                        const isPublished = publishedIds.has(MANAGED_PREFIX + row.user_id);
                        return (
                          <TableRow key={row.user_id}>
                            <TableCell>
                              <input
                                type="checkbox"
                                name="select"
                                value={row.user_id}
                                aria-label={`Select ${row.display_name || row.email || row.user_id}`}
                                className="size-4 accent-primary"
                              />
                            </TableCell>
                            <TableCell className="font-medium tabular-nums">{index + 1}</TableCell>
                            <TableCell>
                              <div className="flex flex-col">
                                <span className="font-medium">{row.display_name || "(no name)"}</span>
                                <span className="text-xs text-muted-foreground">{row.email || row.user_id}</span>
                              </div>
                            </TableCell>
                            <TableCell className="min-w-44">
                              <Input
                                name={`name:${row.user_id}`}
                                defaultValue={suggestName(row.display_name, row.email)}
                                maxLength={40}
                                aria-label={`Public name for ${row.display_name || row.email || row.user_id}`}
                              />
                            </TableCell>
                            <TableCell className="text-right tabular-nums">{row.steps}</TableCell>
                            <TableCell className="text-right font-medium tabular-nums">{row.score}</TableCell>
                            <TableCell className="text-muted-foreground">{formatDate(row.last_active)}</TableCell>
                            <TableCell>
                              {isPublished ? <Badge variant="success">Published</Badge> : <Badge variant="secondary">Not published</Badge>}
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-muted-foreground">
                  Publishing never uploads a photo. The website shows a generated picture instead.
                </p>
                <Button type="submit">Publish selected to website</Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
            <div className="flex flex-col gap-1.5">
              <CardTitle>On the website now</CardTitle>
              <CardDescription>
                What visitors see on the public leaderboard. Remove any row at any time.
              </CardDescription>
            </div>
            <form action={refreshPublished}>
              <Button type="submit" variant="outline" size="sm" disabled={managed.length === 0}>
                <RefreshCw aria-hidden="true" /> Refresh scores
              </Button>
            </form>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">#</TableHead>
                    <TableHead>Name shown</TableHead>
                    <TableHead className="text-right">Steps</TableHead>
                    <TableHead className="text-right">Score</TableHead>
                    <TableHead>Origin</TableHead>
                    <TableHead className="text-right">
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(published ?? []).length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                        Nothing is published. The public leaderboard is empty.
                      </TableCell>
                    </TableRow>
                  ) : (
                    published.map((row, index) => {
                      const isManaged = String(row.id).startsWith(MANAGED_PREFIX);
                      return (
                        <TableRow key={row.id}>
                          <TableCell className="font-medium tabular-nums">{index + 1}</TableCell>
                          <TableCell className="font-medium">{row.display_name}</TableCell>
                          <TableCell className="text-right tabular-nums">{row.steps_completed}</TableCell>
                          <TableCell className="text-right font-medium tabular-nums">{row.score_total}</TableCell>
                          <TableCell>
                            {isManaged ? (
                              <Badge variant="success">Approved by you</Badge>
                            ) : (
                              <Badge variant="destructive">
                                Automatic{row.has_photo ? " + photo" : ""}
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <form action={unpublishEntry}>
                              <input type="hidden" name="id" value={row.id} />
                              <Button type="submit" variant="ghost" size="sm" className="text-destructive">
                                Remove
                              </Button>
                            </form>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
