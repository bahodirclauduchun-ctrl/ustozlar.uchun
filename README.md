# ustoz.biz — Teacher Management System

A teacher management platform built with React, Vite, Tailwind CSS, React Router, React Hook Form, Recharts and Lucide icons. Supabase is the backend: it handles sign-in and stores all data. The interface is in Uzbek (default) and English.

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Supabase

1. Copy `.env.example` to `.env.local` and fill in your project URL and publishable key.
2. In Supabase → Authentication → Email, turn **off** “Confirm email”.
3. In Supabase → SQL Editor, run the files in `supabase/migrations/` in order: `001_classes.sql`, `002_classes_grants.sql`, `003_full_schema.sql`.
4. For password reset: in Supabase → Authentication → URL Configuration → Redirect URLs, add `http://localhost:5173/**` and your production URL.

Stored in Supabase: profiles, classes, students, attendance, grades, timetable lessons and the activity feed. Every table uses row-level security, so each teacher sees only their own data.
Stored in the browser: only the theme and the interface language.

## Features

- **Auth:** login, registration (with validation and a password-strength meter), forgot password and reset password, all through Supabase Auth.
- **Dashboard:** KPI cards, enrollment and average-grade chart, attendance trend, upcoming lessons, recent students, activity feed, quick actions.
- **Students:** search, filters (class and status), sorting, pagination, CSV export, add/edit/delete with photo upload, and a full profile page.
- **Classes:** class cards, create/edit/delete, a details page, and adding or removing students.
- **Attendance:** pick a class and date; mark Present, Absent, Late or Excused; save and edit records; history; per-student percentages.
- **Grades:** add/edit/delete with comments, filters, a performance trend and grade distribution charts.
- **Timetable:** a Monday–Sunday calendar grid (a day list on mobile) with add/edit/delete, conflict detection and subject colors.
- **Settings:** profile, password change, notification preferences, light/dark theme, language (O‘zbekcha / English), cloud data overview.

## Structure

```
src/
  components/{common,layout,dashboard,students,classes,attendance,grades,timetable}
  context/    Auth, Data (Supabase CRUD), Theme, Toast, Confirm
  i18n/       translations (uz.js, en.js); keys are the English source strings
  hooks/      lookups, class stats, debounce, document title, …
  pages/      one file per route
  services/   Supabase client, auth service, db (table mappers + CRUD), storage wrapper
  utils/      helpers, constants, validators, stats
```
