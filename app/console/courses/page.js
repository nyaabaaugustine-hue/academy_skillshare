import { Eye, EyeOff, Pencil, Star } from "lucide-react";

import { requireAdmin } from "../../../lib/admin-auth";
import { db } from "../../../lib/db";
import { PageHeader, safe } from "../lib";
import { Alert } from "../ui/alert";
import { Badge } from "../ui/badge";
import { Button, LinkButton } from "../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { clearCourseFeatured, setCourseFeatured, setCoursePublished } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Courses | SkillBridge console" };

const messages = {
  published: "Course published. It is now visible on the website and in the app.",
  hidden: "Course hidden from the website and the app.",
  featured: "Homepage spotlight updated.",
  unfeatured: "Homepage spotlight cleared.",
};

export default async function CoursesPage({ searchParams }) {
  await requireAdmin();
  const params = (await searchParams) ?? {};
  const courses = await safe(
    db()`
      select id, title, level, duration, format, featured, published, position, start_date
      from lms_courses
      order by position asc, id asc`,
    null,
  );

  return (
    <>
      <PageHeader
        title="Courses"
        description="Choose what learners see. The website and the app read the same course list."
      >
        <div className="flex gap-2">
          <form action={clearCourseFeatured}>
            <Button type="submit" variant="outline" size="sm">
              Clear spotlight
            </Button>
          </form>
          <LinkButton href="/admin/lms" size="sm">
            <Pencil aria-hidden="true" /> Add or edit course details
          </LinkButton>
        </div>
      </PageHeader>

      <div className="flex flex-col gap-6">
        {params.done && messages[params.done] ? <Alert variant="success">{messages[params.done]}</Alert> : null}
        {params.error === "unpublished" ? (
          <Alert variant="destructive">Publish the course first; a hidden course cannot be the spotlight.</Alert>
        ) : null}
        {params.error === "bad" ? <Alert variant="destructive">That request was not valid.</Alert> : null}
        {courses === null ? (
          <Alert variant="destructive">Could not read the course list from the database.</Alert>
        ) : null}

        <Card>
          <CardHeader>
            <CardTitle>All courses</CardTitle>
            <CardDescription>
              Hiding a course removes it everywhere at once. Titles, summaries, images and ordering
              are edited in the classic course editor.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">#</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead>Level</TableHead>
                    <TableHead>Format</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(courses ?? []).length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                        No courses yet. Add one in the classic course editor.
                      </TableCell>
                    </TableRow>
                  ) : (
                    courses.map((course) => (
                      <TableRow key={course.id}>
                        <TableCell className="tabular-nums text-muted-foreground">{course.position}</TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-medium">{course.title}</span>
                            {course.duration ? (
                              <span className="text-xs text-muted-foreground">{course.duration}</span>
                            ) : null}
                          </div>
                        </TableCell>
                        <TableCell>{course.level || "-"}</TableCell>
                        <TableCell>{course.format || "-"}</TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1.5">
                            {course.published ? (
                              <Badge variant="success">Live</Badge>
                            ) : (
                              <Badge variant="secondary">Hidden</Badge>
                            )}
                            {course.featured ? (
                              <Badge variant="warning">
                                <Star className="mr-1 size-3" aria-hidden="true" /> Spotlight
                              </Badge>
                            ) : null}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex justify-end gap-2">
                            <form action={setCourseFeatured}>
                              <input type="hidden" name="id" value={course.id} />
                              <Button
                                type="submit"
                                variant="outline"
                                size="sm"
                                disabled={!course.published || course.featured}
                              >
                                <Star aria-hidden="true" /> Spotlight
                              </Button>
                            </form>
                            <form action={setCoursePublished}>
                              <input type="hidden" name="id" value={course.id} />
                              <input type="hidden" name="publish" value={course.published ? "false" : "true"} />
                              <Button type="submit" variant={course.published ? "ghost" : "default"} size="sm">
                                {course.published ? (
                                  <>
                                    <EyeOff aria-hidden="true" /> Hide
                                  </>
                                ) : (
                                  <>
                                    <Eye aria-hidden="true" /> Publish
                                  </>
                                )}
                              </Button>
                            </form>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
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
