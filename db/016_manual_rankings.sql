-- Manual ranking + course console (/console).
-- Already applied in Neon on 2026-12-05; kept here so a fresh database can be
-- rebuilt. Safe to re-run. Replace skillsbridge_website if your runtime role
-- is named differently.

DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['app_users', 'course_progress', 'lms_courses', 'audit_log']
  LOOP
    IF to_regclass('public.' || t) IS NOT NULL THEN
      EXECUTE format('GRANT SELECT ON public.%I TO skillsbridge_website', t);
    END IF;
  END LOOP;

  IF to_regclass('public.lms_courses') IS NOT NULL THEN
    GRANT UPDATE ON public.lms_courses TO skillsbridge_website;
  END IF;

  IF to_regclass('public.audit_log') IS NOT NULL THEN
    GRANT INSERT ON public.audit_log TO skillsbridge_website;
    -- audit_log.id is bigserial, so inserts also need its sequence.
    GRANT USAGE, SELECT ON SEQUENCE public.audit_log_id_seq TO skillsbridge_website;
  END IF;

  IF to_regclass('public.leaderboard_entries') IS NOT NULL THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON public.leaderboard_entries TO skillsbridge_website;
  END IF;
END
$$;
