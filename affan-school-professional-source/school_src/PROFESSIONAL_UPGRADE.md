# Supabase deployment notes

The current setup and security instructions are maintained in [`README.md`](README.md). Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL Editor, create the first Auth user, set the two public Vite environment variables, and sign in to initialize that user's school.

Never put a Supabase `service_role` key in a `VITE_*` variable or browser bundle. Review the RLS policies and test school/class isolation in the actual Supabase project before entering student data. Existing records from the earlier unscoped schema are preserved but remain inaccessible until explicitly migrated to a school.

The Supabase project, credentials, email delivery, Auth redirect allowlist, and Realtime publication are external setup requirements; they are not configured in this repository.
