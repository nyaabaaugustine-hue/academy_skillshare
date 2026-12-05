import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("account page exposes learning progress and supported learner destinations", () => {
  const account = read("app/account/AccountClient.js");
  assert.match(account, /\/api\/progress/);
  assert.match(account, /Loading your learning progress/);
  assert.match(account, /No completed steps yet/);
  assert.match(account, /Open learner app/);
  assert.match(account, /Rewards & certificates/);
});

test("admin destructive actions use explicit confirmation", () => {
  const lms = read("app/admin/lms/page.js");
  const learners = read("app/admin/learners/page.js");
  const students = read("app/admin/students/page.js");
  const awards = read("app/admin/awards/page.js");
  const script = read("components/admin-confirmation.js");
  for (const source of [lms, learners, students, awards]) {
    assert.match(source, /data-confirm=/);
  }
  assert.match(script, /window\.confirm/);
});

test("admin labels and responsive states are learner-focused", () => {
  const overview = read("app/admin/page.js");
  const css = read("app/admin/admin.css");
  const lms = read("app/admin/lms/page.js");
  assert.match(overview, /Learners in progress/);
  assert.match(overview, /Learner app accounts/);
  assert.match(css, /@media \(max-width: 650px\)/);
  assert.match(css, /min-width: 620px/);
  assert.match(lms, /No courses are in the catalogue yet/);
});
