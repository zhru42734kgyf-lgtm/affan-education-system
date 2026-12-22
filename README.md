# Affan Education System

Teacher school-management application with Supabase authentication, PostgreSQL persistence, school-scoped RLS, student records, classes, attendance, and reports.

Application source and full configuration/setup instructions:
[`affan-school-professional-source/school_src/README.md`](affan-school-professional-source/school_src/README.md)

## GitHub Pages setup

The Pages build reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from repository **Settings → Secrets and variables → Actions**. Add both values there, then approve the pending workflow run under **Actions** if GitHub requests approval. Also set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. Without these values, the deployed app intentionally shows database setup instructions instead of demo student records.

The Supabase anon/publishable key is intended for browser use with the database's RLS policies enabled. Never add a `service_role` key. Follow the application README to create the Supabase project, run the schema, create the initial Auth account, and initialize the school.

For Netlify, the repository-root `netlify.toml` sets the application base directory. Configure the same two public Vite variables in Netlify before deploying.
