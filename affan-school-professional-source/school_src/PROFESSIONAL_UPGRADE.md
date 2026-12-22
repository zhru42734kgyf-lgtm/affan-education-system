# Affan Education System — Live DB Upgrade

Professional responsive teacher register with Supabase Auth, PostgreSQL database and realtime refresh for student/attendance changes.

## Setup before deploying
1. Create a Supabase project.
2. Run `supabase/schema.sql` in Supabase SQL Editor.
3. In Supabase Authentication, create staff accounts (signup is intentionally disabled in the UI).
4. In SQL Editor, assign each staff account a role/class by inserting its Auth UUID into `staff_profiles`. Example: `insert into public.staff_profiles(user_id,role,class_id,display_name) values ('AUTH-USER-UUID','admin',null,'School Admin');` For teacher use role `teacher` and an assigned class id like `class-2`.
5. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to Netlify Site configuration → Environment variables. Never use service_role key in browser/client.
6. Deploy source ZIP using Netlify build settings: command `npm run build`, publish `dist/client`; Node 22+.

App shows a secure setup/login screen if Supabase keys are absent. Anonymous visitors cannot read school records; RLS policies limit teachers to their assigned class and admins to all classes.

## Important
The app screens currently offer classes 1–8. Update `classrooms` seed and `src/data/fixtures.ts` if your school has different classes/sections. This is student and attendance management; marks, fees, parent portal, backup/export and admin UI are future modules. Review/test SQL policies in your Supabase project before entering real children's data. Keep backups and use strong staff passwords.
