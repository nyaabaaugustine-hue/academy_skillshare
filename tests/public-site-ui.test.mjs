import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

test('public navigation keeps public rewards and omits learner settings', () => {
  const chrome = read('components/site-chrome.js');
  assert.match(chrome, /href="\/rewards"/);
  assert.doesNotMatch(chrome, /href="\/settings"/);
});

test('homepage does not imply an unconfirmed course date or open registration', () => {
  const page = read('app/page.js');
  assert.match(page, /course\.id \? course\.startDateLabel : "Date to be announced"/);
  assert.match(page, /COURSE DETAILS TO BE CONFIRMED/);
  assert.doesNotMatch(page, /ENROLMENT OPEN/);
});

test('training cards ask about schedules instead of claiming dates or registration', () => {
  const trainings = read('components/upcoming-trainings.js');
  assert.match(trainings, /item\.id && item\.date \? item\.date : "Date to be announced"/);
  assert.match(trainings, /Ask us about schedules/);
  assert.match(trainings, /Ask about this training/);
  assert.doesNotMatch(trainings, /Registration open|View &amp; register/);
});

test('hero controls avoid overlap and respect reduced-motion preference', () => {
  const hero = read('components/home-hero.js');
  const styles = read('app/globals.css');
  assert.match(hero, /prefers-reduced-motion: reduce/);
  assert.match(hero, /aria-controls="hero-slide-content"/);
  assert.match(styles, /\.hero-caption\{left:5\.2%;right:auto/);
  assert.match(styles, /\.hero-content\{padding-bottom:96px\}/);
});

test('AI tutor CTA stays available without overlapping page content', () => {
  const tutor = read('app/components/AiFloatingButton.js');
  const styles = read('app/globals.css');
  assert.match(tutor, /href=\{HREF\}/);
  assert.match(tutor, /aria-label="Open SkillBridge AI tutor"/);
  assert.doesNotMatch(tutor, /PROMPTS|ai-fab-bubble|setInterval/);
  assert.match(styles, /\.ai-fab-wrap\{position:relative/);
  assert.doesNotMatch(styles, /\.ai-fab-wrap\{position:fixed/);
});

test('premium loader becomes non-interactive while leaving and has a removal fallback', () => {
  const loader = read('app/components/premium-loader.js');
  const styles = read('app/globals.css');
  assert.match(loader, /const remove = setTimeout\(\(\) => setMounted\(false\), 2200\)/);
  assert.match(loader, /event\.propertyName === "opacity"/);
  assert.match(styles, /\.premium-loader\.is-leaving\{[^}]*pointer-events:none/);
});

test('public pages link to the tracked APK and omit fabricated project tiles', () => {
  const homepage = read('app/page.js');
  const settings = read('app/settings/page.js');
  const rewards = read('app/rewards/page.js');
  const apk = path.join(root, 'public', 'downloads', 'skillsbridge-1.0.0-beta.apk');
  assert.ok(fs.existsSync(apk), 'Android download link must have a published asset');
  assert.match(homepage, /href="\/downloads\/skillsbridge-1\.0\.0-beta\.apk"/);
  assert.match(settings, /href="\/downloads\/skillsbridge-1\.0\.0-beta\.apk"/);
  assert.match(homepage, /No learner projects are published yet/);
  assert.match(rewards, /No learner projects are published yet/);
  assert.doesNotMatch(homepage, /project-tile/);
});

test('school enquiry copy describes an enquiry, not immediate registration', () => {
  const homepage = read('app/page.js');
  assert.match(homepage, /Tell us about your school/);
  assert.match(homepage, /Approximate number of learners/);
  assert.match(homepage, /Send school enquiry/);
});
