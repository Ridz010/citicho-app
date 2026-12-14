# Database tests

`collaboration.sql` checks the social rules in Postgres itself, as three
accounts: friend requests, groups, invitations and links, RLS isolation of
personal data, private minutes, chat notifications, nudge limits, marking a
group day complete, the last-owner guard, notification preferences and
cascade deletes. It ends with `ALL CHECKS PASSED` or stops at the first
failure.

`group-tasks.sql` checks Tugas Kelompok as four accounts: creating (dates,
part count, no direct writes), outsiders seeing nothing, claiming into the
claimer's own planner only, progress and estimate syncing from the personal
task, releasing (with or without deleting the copy), an owner freeing a part
without touching the holder's planner, deleting the personal task or leaving
the group reopening the part, finishing every part, notification
preferences, editing (creator or owner only, holders' planners untouched
until they sync their own copy), overdue tasks and cascade deletes. It ends with
`ALL GROUP TASK CHECKS PASSED`.

Run it on a throwaway local Postgres (never on the Supabase project):

```sh
initdb -D ./pgtest -U postgres -A trust
pg_ctl -D ./pgtest -o "-p 55432" start
psql -p 55432 -U postgres -c "create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;"
psql -p 55432 -U postgres -c "create database citicho_check"
for f in supabase/tests/supabase-stub.sql supabase/migrations/*.sql supabase/tests/collaboration.sql supabase/tests/group-tasks.sql; do
  psql -p 55432 -U postgres -d citicho_check -v ON_ERROR_STOP=1 -f "$f" || break
done
pg_ctl -D ./pgtest stop
```
