-- Fix for "permission denied for table classes".
-- Signed-in users get table access; RLS policies still restrict each teacher to their own classes.
grant select, insert, update, delete on public.classes to authenticated;
