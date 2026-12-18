-- Classes table: each teacher sees and manages only their own classes.
-- Run once in Supabase Dashboard → SQL Editor.

create table if not exists public.classes (
  id          uuid primary key default gen_random_uuid(),
  teacher_id  uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 50),
  subject     text not null check (char_length(subject) between 1 and 60),
  description text not null default '' check (char_length(description) <= 300),
  schedule    text not null default '',
  room        text not null default '',
  status      text not null default 'active' check (status in ('active', 'upcoming', 'completed')),
  color       text not null default 'indigo',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- A teacher can't have two classes with the same name.
create unique index if not exists classes_teacher_name_key on public.classes (teacher_id, lower(name));
create index if not exists classes_teacher_id_idx on public.classes (teacher_id);

-- Keep updated_at current.
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists classes_set_updated_at on public.classes;
create trigger classes_set_updated_at
  before update on public.classes
  for each row execute function public.set_updated_at();

-- Let signed-in users use the table through the API (RLS below still limits them to their own rows).
grant select, insert, update, delete on public.classes to authenticated;

-- Row Level Security: only the owner can read or change a class.
alter table public.classes enable row level security;

drop policy if exists "Teachers read own classes" on public.classes;
create policy "Teachers read own classes" on public.classes
  for select to authenticated using (teacher_id = auth.uid());

drop policy if exists "Teachers create own classes" on public.classes;
create policy "Teachers create own classes" on public.classes
  for insert to authenticated with check (teacher_id = auth.uid());

drop policy if exists "Teachers update own classes" on public.classes;
create policy "Teachers update own classes" on public.classes
  for update to authenticated using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());

drop policy if exists "Teachers delete own classes" on public.classes;
create policy "Teachers delete own classes" on public.classes
  for delete to authenticated using (teacher_id = auth.uid());
