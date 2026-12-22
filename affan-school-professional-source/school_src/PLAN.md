# Affan Education System: roadmap

## Delivered in the current source

- Protected teacher app with Supabase email/password auth, persistent sessions and password recovery.
- First-account school initialization with tenant-specific RLS and no public sign-up.
- Persistent student CRUD and searchable/filterable class register.
- Class/section creation and deletion safeguards for admins.
- Date-based attendance entry, explicit review/save, history and realtime refresh.
- School dashboard, student profiles, attendance summaries, CSV export and print view.
- Netlify configuration and Supabase setup documentation.

Live operation still requires a Supabase project, valid environment variables, Auth users, and enabled Realtime publication. Existing data from the earlier global schema must be deliberately assigned to a school before it can be accessed.

## Remaining work

- Admin UI for staff invitations, roles and class assignment (currently configured in Supabase).
- Student photo/document uploads with protected Supabase Storage policies.
- School-specific working-day and holiday calendar.
- Database-side pagination/filtering for very large schools; the current client cache is limited to 1,000 students and 10,000 attendance rows.
- Audit/activity feed and export/backup automation.
- Marks, exam results, fees, homework, parent portal and bulk import.

## Product decisions

- UI copy remains Roman Hindi/Urdu with everyday English school words; `<html lang="hi-Latn">`.
- Attendance uses Present, Absent and Leave (`P`, `A`, `L`); only saved records are included in reports.
- Sunday is currently treated as a weekly holiday. Each school needs a configurable calendar before weekday counts can represent actual working days.
