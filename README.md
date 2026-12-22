# Affan Education System

Teacher school-management application with Supabase authentication, PostgreSQL persistence, school-scoped RLS, student records, classes, attendance, and reports.

Application source and full configuration/setup instructions:
[`affan-school-professional-source/school_src/README.md`](affan-school-professional-source/school_src/README.md)

For Netlify, the repository-root `netlify.toml` sets the application base directory. Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Netlify before deploying. The static GitHub Pages build is only a UI shell, not a production database deployment.
