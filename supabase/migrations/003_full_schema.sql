-- Full schema: teacher profiles, students, attendance, grades, lessons and activity feed.
-- Run once in Supabase Dashboard → SQL Editor (after 001_classes.sql and 002_classes_grants.sql).
-- Every table is private to the teacher who owns the rows (Row Level Security).

-- ============ Profiles ============
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null default '' check (char_length(full_name) <= 60),
  phone       text not null default '',
  subject     text not null default '',
  school      text not null default '',
  bio         text not null default '' check (char_length(bio) <= 300),
  avatar      text,
  preferences jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- ============ Students ============
create table if not exists public.students (
  id              uuid primary key default gen_random_uuid(),
  teacher_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  class_id        uuid references public.classes (id) on delete set null,
  full_name       text not null check (char_length(full_name) between 1 and 60),
  email           text not null,
  phone           text not null default '',
  enrollment_date date not null default current_date,
  status          text not null default 'active' check (status in ('active', 'inactive', 'suspended', 'graduated')),
  photo           text,
  date_of_birth   date,
  guardian        text not null default '',
  address         text not null default '',
  notes           text not null default '' check (char_length(notes) <= 500),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create unique index if not exists students_teacher_email_key on public.students (teacher_id, lower(email));
create index if not exists students_teacher_idx on public.students (teacher_id);
create index if not exists students_class_idx on public.students (class_id);

drop trigger if exists students_set_updated_at on public.students;
create trigger students_set_updated_at before update on public.students
  for each row execute function public.set_updated_at();

-- ============ Attendance (one row per student per lesson day) ============
create table if not exists public.attendance (
  id         uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  class_id   uuid not null references public.classes (id) on delete cascade,
  student_id uuid not null references public.students (id) on delete cascade,
  date       date not null,
  status     text not null check (status in ('present', 'absent', 'late', 'excused')),
  updated_at timestamptz not null default now(),
  unique (student_id, class_id, date)
);
create index if not exists attendance_teacher_idx on public.attendance (teacher_id);
create index if not exists attendance_class_date_idx on public.attendance (class_id, date);

drop trigger if exists attendance_set_updated_at on public.attendance;
create trigger attendance_set_updated_at before update on public.attendance
  for each row execute function public.set_updated_at();

-- ============ Grades ============
create table if not exists public.grades (
  id         uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  student_id uuid not null references public.students (id) on delete cascade,
  class_id   uuid references public.classes (id) on delete set null,
  subject    text not null,
  title      text not null check (char_length(title) between 1 and 80),
  type       text not null default 'Assignment',
  score      numeric(6, 2) not null check (score >= 0),
  max_score  numeric(6, 2) not null default 100 check (max_score > 0),
  date       date not null default current_date,
  comment    text not null default '' check (char_length(comment) <= 400),
  created_at timestamptz not null default now(),
  check (score <= max_score)
);
create index if not exists grades_teacher_idx on public.grades (teacher_id);
create index if not exists grades_student_idx on public.grades (student_id);

-- ============ Timetable lessons ============
create table if not exists public.lessons (
  id         uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  class_id   uuid not null references public.classes (id) on delete cascade,
  subject    text not null,
  title      text not null,
  day        smallint not null check (day between 0 and 6),
  start_time text not null check (start_time ~ '^\d{2}:\d{2}$'),
  end_time   text not null check (end_time ~ '^\d{2}:\d{2}$'),
  location   text not null default '',
  notes      text not null default '',
  created_at timestamptz not null default now(),
  check (end_time > start_time)
);
create index if not exists lessons_teacher_idx on public.lessons (teacher_id);

-- ============ Activity feed ============
create table if not exists public.activities (
  id         uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  type       text not null,
  action     text not null,
  params     jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists activities_teacher_created_idx on public.activities (teacher_id, created_at desc);

-- ============ Ownership helpers (created after the tables they read) ============
-- Helper: does the given class belong to the current teacher?
create or replace function public.owns_class(cid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select cid is null or exists (select 1 from public.classes c where c.id = cid and c.teacher_id = auth.uid());
$$;

-- Helper: does the given student belong to the current teacher?
create or replace function public.owns_student(sid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.students s where s.id = sid and s.teacher_id = auth.uid());
$$;

-- ============ Access ============
grant select, insert, update, delete on public.profiles, public.students, public.attendance,
  public.grades, public.lessons, public.activities to authenticated;

alter table public.profiles   enable row level security;
alter table public.students   enable row level security;
alter table public.attendance enable row level security;
alter table public.grades     enable row level security;
alter table public.lessons    enable row level security;
alter table public.activities enable row level security;

-- Profiles: a teacher manages only their own profile.
drop policy if exists "Own profile" on public.profiles;
create policy "Own profile" on public.profiles for all to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Students: own rows, and the class (if any) must be the teacher's own.
drop policy if exists "Own students" on public.students;
create policy "Own students" on public.students for all to authenticated
  using (teacher_id = auth.uid())
  with check (teacher_id = auth.uid() and public.owns_class(class_id));

-- Attendance: own rows, own class, own student.
drop policy if exists "Own attendance" on public.attendance;
create policy "Own attendance" on public.attendance for all to authenticated
  using (teacher_id = auth.uid())
  with check (teacher_id = auth.uid() and public.owns_class(class_id) and public.owns_student(student_id));

-- Grades: own rows, own student, own class (if any).
drop policy if exists "Own grades" on public.grades;
create policy "Own grades" on public.grades for all to authenticated
  using (teacher_id = auth.uid())
  with check (teacher_id = auth.uid() and public.owns_student(student_id) and public.owns_class(class_id));

-- Lessons: own rows, own class.
drop policy if exists "Own lessons" on public.lessons;
create policy "Own lessons" on public.lessons for all to authenticated
  using (teacher_id = auth.uid())
  with check (teacher_id = auth.uid() and public.owns_class(class_id));

-- Activities: own rows.
drop policy if exists "Own activities" on public.activities;
create policy "Own activities" on public.activities for all to authenticated
  using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());
