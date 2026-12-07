-- AI tutor reports (Google Play "AI-Generated Content" policy).
-- Learners can report an AI tutor answer in the app. Reports are stored here
-- and reviewed in /console/reports.
--
-- Apply once as the Neon database owner. Safe to re-run.
-- Data minimisation: only a short excerpt of the AI's answer is stored, never
-- the learner's question, name or email. user_id is stored only if the
-- request carried a valid session; it is never taken from the request body.

create table if not exists public.tutor_reports (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  user_id text,
  reason text not null,
  reply_excerpt text not null,
  platform text not null default 'unknown',
  app_version text,
  status text not null default 'open'
    check (status in ('open', 'reviewed', 'actioned')),
  reviewed_at timestamptz,
  reviewed_by text
);

create index if not exists tutor_reports_status_created_idx
  on public.tutor_reports (status, created_at desc);

-- Runtime role: insert from the public route; read and update from the console.
grant select, insert, update on public.tutor_reports to skillsbridge_website;
grant usage, select on sequence public.tutor_reports_id_seq to skillsbridge_website;
-- Account deletion removes a deleted user's report links (see /api/account).
grant delete on public.tutor_reports to skillsbridge_website;
