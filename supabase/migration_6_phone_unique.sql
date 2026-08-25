-- ============================================================
-- Migration 6 — run this in Supabase Dashboard → SQL Editor if
-- you already ran schema.sql/migration_5_auth.sql before this
-- update. Safe to re-run.
--
-- Makes phone number unique per account (one signup per number) and
-- adds a helper function the sign-up form uses to check that before
-- attempting to create the account.
--
-- NOTE: if any two existing profiles already share the same phone
-- number (or blank/duplicate blanks), creating the unique index will
-- fail — clean those up first, e.g.:
--   select phone, count(*) from profiles
--   where phone is not null and phone <> ''
--   group by phone having count(*) > 1;
-- ============================================================

create unique index if not exists profiles_phone_unique_idx
  on profiles (phone) where phone is not null and phone <> '';

create or replace function phone_is_taken(p_phone text)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from profiles
    where phone = p_phone and phone is not null and phone <> ''
  );
$$;

grant execute on function phone_is_taken(text) to anon, authenticated;
