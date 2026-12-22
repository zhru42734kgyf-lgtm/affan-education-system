-- Affan Education System: tenant-isolated Supabase schema.
-- Safe to run on a new project or over the previous Affan schema. Existing
-- rows are retained; legacy rows without a school_id remain inaccessible
-- until an administrator explicitly assigns them to a school.

create extension if not exists pgcrypto;

create table if not exists public.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 2 and 120),
  created_at timestamptz not null default now()
);

create table if not exists public.classrooms (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  teacher text not null default '',
  school_id uuid references public.schools(id) on delete cascade,
  section text not null default 'A',
  created_at timestamptz not null default now(),
  constraint classrooms_name_not_blank check (length(trim(name)) > 0),
  constraint classrooms_section_not_blank check (length(trim(section)) > 0)
);

alter table public.classrooms add column if not exists school_id uuid references public.schools(id) on delete cascade;
alter table public.classrooms add column if not exists section text not null default 'A';
alter table public.classrooms add column if not exists created_at timestamptz not null default now();

create table if not exists public.staff_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  school_id uuid not null references public.schools(id) on delete cascade,
  role text not null default 'teacher' check (role in ('teacher', 'admin')),
  class_id text references public.classrooms(id) on delete set null,
  display_name text not null default '',
  created_at timestamptz not null default now()
);

alter table public.staff_profiles add column if not exists school_id uuid references public.schools(id) on delete cascade;
alter table public.staff_profiles add column if not exists role text not null default 'teacher';
alter table public.staff_profiles add column if not exists class_id text references public.classrooms(id) on delete set null;
alter table public.staff_profiles add column if not exists display_name text not null default '';
alter table public.staff_profiles add column if not exists created_at timestamptz not null default now();

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  class_id text not null references public.classrooms(id) on delete restrict,
  roll integer not null check (roll between 1 and 9999),
  name text not null check (length(trim(name)) >= 2),
  guardian text not null default '',
  phone text not null default '',
  dob date,
  address text not null default '',
  admission_no text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now(),
  school_id uuid references public.schools(id) on delete cascade,
  father_name text not null default '',
  guardian_name text not null default '',
  guardian_phone text not null default '',
  gender text not null default 'unspecified' check (gender in ('female', 'male', 'other', 'unspecified')),
  admission_date date not null default current_date,
  photo_url text,
  status text not null default 'active' check (status in ('active', 'inactive', 'graduated')),
  updated_at timestamptz not null default now(),
  constraint students_roll_positive check (roll > 0)
);

alter table public.students add column if not exists school_id uuid references public.schools(id) on delete cascade;
alter table public.students add column if not exists father_name text not null default '';
alter table public.students add column if not exists guardian_name text not null default '';
alter table public.students add column if not exists guardian_phone text not null default '';
alter table public.students add column if not exists gender text not null default 'unspecified';
alter table public.students add column if not exists admission_date date not null default current_date;
alter table public.students add column if not exists photo_url text;
alter table public.students add column if not exists status text not null default 'active';
alter table public.students add column if not exists updated_at timestamptz not null default now();

create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  attendance_date date not null,
  mark text not null check (mark in ('P', 'A', 'L')),
  updated_at timestamptz not null default now(),
  school_id uuid references public.schools(id) on delete cascade,
  remarks text not null default '',
  created_at timestamptz not null default now(),
  unique (student_id, attendance_date)
);

alter table public.attendance add column if not exists school_id uuid references public.schools(id) on delete cascade;
alter table public.attendance add column if not exists remarks text not null default '';
alter table public.attendance add column if not exists created_at timestamptz not null default now();

do $constraints$
begin
  if not exists (select 1 from pg_constraint where conname = 'classrooms_name_not_blank') then
    alter table public.classrooms add constraint classrooms_name_not_blank check (length(trim(name)) > 0);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'classrooms_section_not_blank') then
    alter table public.classrooms add constraint classrooms_section_not_blank check (length(trim(section)) > 0);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'students_roll_positive') then
    alter table public.students add constraint students_roll_positive check (roll between 1 and 9999);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'students_gender_valid') then
    alter table public.students add constraint students_gender_valid check (gender in ('female', 'male', 'other', 'unspecified'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'students_status_valid') then
    alter table public.students add constraint students_status_valid check (status in ('active', 'inactive', 'graduated'));
  end if;
end
$constraints$;

create index if not exists classrooms_school_name_idx on public.classrooms(school_id, name, section);
create unique index if not exists classrooms_school_name_section_uidx
  on public.classrooms(school_id, lower(name), lower(section))
  where school_id is not null;
create index if not exists students_school_class_roll_idx on public.students(school_id, class_id, roll);
create unique index if not exists students_class_roll_uidx on public.students(class_id, roll);
create unique index if not exists students_school_admission_uidx
  on public.students(school_id, lower(admission_no))
  where school_id is not null and length(trim(admission_no)) > 0;
create index if not exists attendance_school_date_idx on public.attendance(school_id, attendance_date);
create unique index if not exists attendance_student_date_uidx on public.attendance(student_id, attendance_date);
create index if not exists staff_profiles_school_idx on public.staff_profiles(school_id, role);
alter table public.attendance replica identity full;

create or replace function public.current_school_id()
returns uuid
language sql stable security definer
set search_path = public, pg_temp
as $$
  select school_id from public.staff_profiles where user_id = auth.uid()
$$;

create or replace function public.is_school_admin()
returns boolean
language sql stable security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.staff_profiles
    where user_id = auth.uid() and role = 'admin'
  )
$$;

create or replace function public.can_access_class(target_class text)
returns boolean
language sql stable security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.staff_profiles p
    join public.classrooms c on c.id = target_class and c.school_id = p.school_id
    where p.user_id = auth.uid()
      and (p.role = 'admin' or p.class_id = target_class)
  )
$$;

create or replace function public.initialize_school(p_school_name text, p_full_name text)
returns uuid
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  new_school_id uuid;
  class_name text;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;
  if exists (select 1 from public.staff_profiles where user_id = auth.uid()) then
    raise exception 'This account already belongs to a school';
  end if;
  if length(trim(coalesce(p_school_name, ''))) not between 2 and 120 then
    raise exception 'School name must contain 2 to 120 characters';
  end if;
  if length(trim(coalesce(p_full_name, ''))) not between 2 and 120 then
    raise exception 'Name must contain 2 to 120 characters';
  end if;

  insert into public.schools(name) values (trim(p_school_name))
    returning id into new_school_id;
  insert into public.staff_profiles(user_id, school_id, role, display_name)
    values (auth.uid(), new_school_id, 'admin', trim(p_full_name));

  foreach class_name in array array['Nursery', 'KG', 'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10']
  loop
    insert into public.classrooms(id, school_id, name, section)
      values (gen_random_uuid()::text, new_school_id, class_name, 'A');
  end loop;

  return new_school_id;
end
$$;

revoke all on function public.current_school_id() from public;
revoke all on function public.is_school_admin() from public;
revoke all on function public.can_access_class(text) from public;
revoke all on function public.initialize_school(text, text) from public;
grant execute on function public.current_school_id() to authenticated;
grant execute on function public.is_school_admin() to authenticated;
grant execute on function public.can_access_class(text) to authenticated;
grant execute on function public.initialize_school(text, text) to authenticated;

alter table public.schools enable row level security;
alter table public.staff_profiles enable row level security;
alter table public.classrooms enable row level security;
alter table public.students enable row level security;
alter table public.attendance enable row level security;

-- Remove policies from the previous class-only schema before installing the
-- tenant-aware policies below. PostgreSQL combines permissive policies with OR.
drop policy if exists "staff read own profile" on public.staff_profiles;
drop policy if exists "admin manage staff" on public.staff_profiles;
drop policy if exists "signed in staff read classes" on public.classrooms;
drop policy if exists "staff view assigned students" on public.students;
drop policy if exists "staff add assigned students" on public.students;
drop policy if exists "staff update assigned students" on public.students;
drop policy if exists "staff delete assigned students" on public.students;
drop policy if exists "staff view attendance for assigned students" on public.attendance;
drop policy if exists "staff add attendance for assigned students" on public.attendance;
drop policy if exists "staff update attendance for assigned students" on public.attendance;
drop policy if exists "staff delete attendance for assigned students" on public.attendance;

drop policy if exists "staff read own school" on public.schools;
create policy "staff read own school" on public.schools
  for select to authenticated using (id = public.current_school_id());

drop policy if exists "staff read school profiles" on public.staff_profiles;
create policy "staff read school profiles" on public.staff_profiles
  for select to authenticated using (
    user_id = auth.uid()
    or (public.is_school_admin() and school_id = public.current_school_id())
  );
drop policy if exists "admins manage school profiles" on public.staff_profiles;
create policy "admins manage school profiles" on public.staff_profiles
  for all to authenticated
  using (public.is_school_admin() and school_id = public.current_school_id())
  with check (public.is_school_admin() and school_id = public.current_school_id());

drop policy if exists "staff read assigned classrooms" on public.classrooms;
create policy "staff read assigned classrooms" on public.classrooms
  for select to authenticated using (
    school_id = public.current_school_id()
    and (public.is_school_admin() or id = (select class_id from public.staff_profiles where user_id = auth.uid()))
  );
drop policy if exists "admins insert classrooms" on public.classrooms;
create policy "admins insert classrooms" on public.classrooms
  for insert to authenticated with check (
    public.is_school_admin() and school_id = public.current_school_id()
  );
drop policy if exists "admins update classrooms" on public.classrooms;
create policy "admins update classrooms" on public.classrooms
  for update to authenticated
  using (public.is_school_admin() and school_id = public.current_school_id())
  with check (public.is_school_admin() and school_id = public.current_school_id());
drop policy if exists "admins delete empty classrooms" on public.classrooms;
create policy "admins delete empty classrooms" on public.classrooms
  for delete to authenticated using (
    public.is_school_admin()
    and school_id = public.current_school_id()
    and not exists (select 1 from public.students s where s.class_id = classrooms.id)
    and not exists (
      select 1 from public.attendance a
      join public.students s on s.id = a.student_id
      where s.class_id = classrooms.id
    )
  );

drop policy if exists "staff access assigned students" on public.students;
create policy "staff access assigned students" on public.students
  for all to authenticated
  using (school_id = public.current_school_id() and public.can_access_class(class_id))
  with check (
    school_id = public.current_school_id()
    and public.can_access_class(class_id)
  );

drop policy if exists "staff access assigned attendance" on public.attendance;
create policy "staff access assigned attendance" on public.attendance
  for all to authenticated
  using (
    school_id = public.current_school_id()
    and exists (
      select 1 from public.students s
      where s.id = attendance.student_id
        and s.school_id = attendance.school_id
        and public.can_access_class(s.class_id)
    )
  )
  with check (
    school_id = public.current_school_id()
    and exists (
      select 1 from public.students s
      where s.id = attendance.student_id
        and s.school_id = attendance.school_id
        and public.can_access_class(s.class_id)
    )
  );

create or replace function public.set_student_school_id()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  select school_id into new.school_id from public.classrooms where id = new.class_id;
  if new.school_id is null then
    raise exception 'Class must belong to a school';
  end if;
  new.updated_at = now();
  return new;
end
$$;

create or replace function public.validate_student_dates()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  school_today date := timezone('Asia/Kolkata', now())::date;
begin
  if new.dob is not null and new.dob > school_today then
    raise exception 'Date of birth cannot be in the future';
  end if;
  if new.admission_date > school_today then
    raise exception 'Admission date cannot be in the future';
  end if;
  return new;
end
$$;

drop trigger if exists students_validate_dates on public.students;
create trigger students_validate_dates
  before insert or update of dob, admission_date on public.students
  for each row execute function public.validate_student_dates();

drop trigger if exists students_set_school_id on public.students;
create trigger students_set_school_id
  before insert or update of class_id on public.students
  for each row execute function public.set_student_school_id();

create or replace function public.set_attendance_school_id()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if new.attendance_date > timezone('Asia/Kolkata', now())::date then
    raise exception 'Attendance date cannot be in the future';
  end if;
  select school_id into new.school_id from public.students where id = new.student_id;
  if new.school_id is null then
    raise exception 'Student must belong to a school';
  end if;
  new.updated_at = now();
  return new;
end
$$;

drop trigger if exists attendance_set_school_id on public.attendance;
create trigger attendance_set_school_id
  before insert or update of student_id, attendance_date on public.attendance
  for each row execute function public.set_attendance_school_id();

-- Supabase Dashboard > Database > Publications: enable public.students,
-- public.classrooms and public.attendance in supabase_realtime.
