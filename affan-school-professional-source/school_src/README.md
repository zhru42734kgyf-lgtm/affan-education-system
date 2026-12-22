# Affan Education System

Affan Education System is a teacher-facing school register built with React, TypeScript, TanStack Start, Vite, Tailwind CSS, and Supabase. It keeps student and attendance records in PostgreSQL and requires a signed-in school account before rendering school data.

## Features

- Supabase email/password login, persistent sessions, password reset and protected routes.
- First-admin school setup; it creates an isolated school and starter classes without public sign-up or joining an existing school.
- School-scoped Row Level Security for profiles, classes, students and attendance.
- Student create, view, update and delete; admission/roll uniqueness is checked by PostgreSQL.
- Class and section management for admins; a class with students/attendance cannot be deleted.
- Attendance by date, status editing, mark-all-present staging, explicit save confirmation and realtime refresh.
- School dashboard, student profiles, attendance history, date/class filters, print and CSV export.
- Responsive layouts and Netlify-compatible TanStack Start server rendering.

Student photos/storage, a school holiday calendar, teacher invitations/assignment UI, PDF generation and formal audit/activity history are not implemented. Staff accounts and class assignments are managed in Supabase until an admin-management workflow is added.

## Local setup

Requirements: Node.js 24 (or the supported versions in `package.json`) and pnpm 10.

```bash
npx pnpm@10 install --frozen-lockfile
cp .env.example .env
# Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env
npx pnpm@10 dev
```

Open `http://localhost:3000`. If Supabase is not configured, the app displays setup guidance and does not use a local/demo database.

## Supabase and authentication setup

1. Create a Supabase project and run [`supabase/schema.sql`](supabase/schema.sql) in its SQL Editor.
2. In Authentication → Users, create the initial administrator account. Public sign-up is intentionally not exposed.
3. Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. The browser must use the publishable/anon key only; never use `service_role`.
4. Sign in with the new administrator. The first signed-in account without a profile is prompted to create its own school. That account becomes the school admin and starter classes are created.
5. To add a staff member, create their Auth user in the Supabase dashboard, then add a profile as the school admin in SQL Editor. Replace the sample IDs with values from your project:

   ```sql
   insert into public.staff_profiles (user_id, school_id, role, class_id, display_name)
   values ('AUTH-USER-UUID', 'SCHOOL-UUID', 'teacher', 'CLASSROOM-ID', 'Teacher name');
   ```

   Set `role` to `admin` for a school administrator and `class_id` to `null` for that administrator. Teachers are limited to the assigned class by RLS.

6. In Supabase Database → Publications, enable `classrooms`, `students` and `attendance` in `supabase_realtime` for cross-device refresh.
7. Enable email delivery and configure the Auth redirect allowlist for the deployed domain if password recovery is used.

The schema can be re-run without dropping tables. If upgrading a database created with the earlier Affan schema, take a backup first: the additive schema preserves legacy rows, but those old rows have no `school_id` and are intentionally inaccessible until explicitly mapped to a school. Do not enter real student data until the migration and RLS setup are reviewed in the target Supabase project.

For an existing Affan database, run the schema first, then assign its old records to a school in the SQL Editor. Replace the school name and admin Auth UUID; run this once, in a transaction. It retains existing class, student, attendance, and staff rows:

```sql
begin;
do $$
declare
  migrated_school_id uuid;
  first_admin_id uuid := 'REPLACE-WITH-ADMIN-AUTH-UUID';
begin
  insert into public.schools(name)
    values ('Your School Name')
    returning id into migrated_school_id;

  update public.classrooms set school_id = migrated_school_id where school_id is null;
  update public.students set school_id = migrated_school_id where school_id is null;
  update public.attendance set school_id = migrated_school_id where school_id is null;
  update public.staff_profiles set school_id = migrated_school_id where school_id is null;
  update public.staff_profiles
    set role = 'admin', class_id = null
    where user_id = first_admin_id and school_id = migrated_school_id;
end
$$;
commit;
```

Check that every legacy class, student, attendance row, and staff profile now has the intended `school_id` before signing in. The account whose UUID is `first_admin_id` becomes the admin; previous class assignments are retained for other staff. If the migration errors, roll back and resolve existing duplicate class/student values before retrying.

## Netlify deployment

This repository includes a root `netlify.toml` with the app base directory configured. Connect the repository to Netlify, set the two `VITE_SUPABASE_*` environment variables, and deploy. Netlify builds the TanStack Start server and serves direct navigation to nested routes through its SSR function. Do not replace that handler with a static `index.html` rewrite.

The app also supports a static GitHub Pages build. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under repository Settings → Secrets and variables → Actions; the Pages workflow passes them into the build. In Settings → Pages, select GitHub Actions as the deployment source. The Pages version uses client-side routes with an SPA fallback, and relies on Supabase Auth and RLS for data protection. It does not include Netlify's server-rendered deployment.

## Useful commands

```bash
npx pnpm@10 build
npx pnpm@10 typecheck
npx pnpm@10 lint
npx pnpm@10 test
```

## Data limits and verification

The browser currently caches up to 1,000 student rows and 10,000 attendance rows from the preceding 366 days. Reports and student profiles use that saved-record window; dates beyond it are not loaded. The student list paginates the cached results; this is suitable for small-to-medium schools, but deployments expecting larger datasets should move list/report filtering and pagination to database queries before production use. Real Supabase authentication, RLS, persistence and realtime behavior require a configured project and were not testable without project credentials.
