-- ============================================================
-- Migration 7 — run this in Supabase Dashboard → SQL Editor if
-- you already ran schema.sql before the Owner-adds-Employees
-- feature existed. Safe to re-run.
--
-- Adds: is_owner() (narrower than is_staff() — Owner only), the
-- Owner-manages-everyone RLS policy, and — critically — lets the
-- create-employee Edge Function (which runs with the service_role
-- key, no auth.uid() of its own) actually set an employee's role
-- instead of it silently reverting back to 'customer'.
-- ============================================================

create or replace function is_owner()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from profiles p
    where p.id = auth.uid() and p.role = 'owner' and p.status = 'active'
  );
$$;

grant execute on function is_owner() to anon, authenticated;

-- Re-defines the existing trigger (from migration_5_auth.sql) to add
-- the service_role bypass and tighten "who can change roles" from
-- any staff member down to Owner only.
create or replace function prevent_role_self_escalation()
returns trigger
language plpgsql
as $$
begin
  if not is_owner() and auth.role() <> 'service_role' then
    new.role := old.role;
    new.status := old.status;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_role_self_escalation on profiles;
create trigger trg_prevent_role_self_escalation
  before update on profiles
  for each row execute function prevent_role_self_escalation();

-- Replace the old "any staff can manage everyone's profile" policy
-- with: any staff can VIEW the list, only Owner can add/edit/suspend.
drop policy if exists "profiles_all_staff" on profiles;
drop policy if exists "profiles_select_staff" on profiles;
create policy "profiles_select_staff" on profiles for select using (is_staff());
drop policy if exists "profiles_owner_manage" on profiles;
create policy "profiles_owner_manage" on profiles for all using (is_owner()) with check (is_owner());
