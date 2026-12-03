-- Account deletion (Google Play requirement).
-- Apply once as the Neon database owner (Neon SQL editor, or
--   psql "$DATABASE_URL" -f db/015_account_deletion.sql).
--
-- Why: DELETE /api/account removes one signed-in user's rows. The runtime role
-- was granted only SELECT/INSERT/UPDATE on several of these tables
-- (002_shared_progress.sql, 014_announcements.sql), so without this the route
-- fails with "permission denied". Runtime code still never runs DDL.
--
-- Safe to re-run. Tables that do not exist in this database are skipped.
-- Replace skillsbridge_website if the Neon runtime uses a different role.

DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'notification_deliveries',
    'notifications',
    'notification_preferences',
    'user_devices',
    'push_subscriptions',
    'fcm_tokens',
    'announcement_reads',
    'tutor_bookmarks',
    'tutor_history',
    'playground_snippets',
    'account_preferences',
    'course_progress_events',
    'course_progress',
    'app_users',
    'parent_learner',
    'leaderboard_entries'
  ]
  LOOP
    IF to_regclass('public.' || t) IS NOT NULL THEN
      EXECUTE format('GRANT DELETE ON public.%I TO skillsbridge_website', t);
    ELSE
      RAISE NOTICE 'Skipping %, table not found', t;
    END IF;
  END LOOP;
END
$$;

-- Verify (should list one row per existing table with DELETE = true):
-- SELECT table_name, has_table_privilege('skillsbridge_website', 'public.' || table_name, 'DELETE') AS can_delete
-- FROM information_schema.tables
-- WHERE table_schema = 'public'
--   AND table_name IN ('notifications','user_devices','fcm_tokens','announcement_reads',
--                      'tutor_history','tutor_bookmarks','playground_snippets','account_preferences',
--                      'course_progress_events','course_progress','app_users','leaderboard_entries');
