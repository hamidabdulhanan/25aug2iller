-- ============================================================
-- Migration 2 — run this in Supabase Dashboard → SQL Editor
-- (after you've already run schema.sql once). Safe to re-run.
-- Adds: dine-in service type + waiter charge, riders, team
-- members, site settings, a locked-order-status trigger, and
-- a fuller order status list.
-- ============================================================

-- ---------- orders: new columns ----------
alter table orders add column if not exists service_type text
  check (service_type in ('self-service', 'waiter'));
alter table orders add column if not exists waiter_charge numeric not null default 0;
alter table orders add column if not exists rider_id uuid;
alter table orders add column if not exists updated_at timestamptz not null default now();

-- widen the status list to include "Ready" (used for dine-in/takeaway
-- pickup-ready notifications) — drop + recreate the check constraint
alter table orders drop constraint if exists orders_status_check;
alter table orders add constraint orders_status_check
  check (status in ('Pending', 'Confirmed', 'Preparing', 'Ready', 'Out For Delivery', 'Delivered', 'Cancelled'));

-- ---------- riders ----------
create table if not exists riders (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  status text not null default 'active' check (status in ('active', 'inactive')),
  created_at timestamptz not null default now()
);

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'orders_rider_id_fkey'
  ) then
    alter table orders add constraint orders_rider_id_fkey
      foreign key (rider_id) references riders(id) on delete set null;
  end if;
end $$;

alter table riders enable row level security;
drop policy if exists "riders_all_admin" on riders;
create policy "riders_all_admin" on riders for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- ---------- team_members ----------
create table if not exists team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  designation text not null,
  photo text,
  sort_order int not null default 0,
  status text not null default 'active' check (status in ('active', 'inactive')),
  created_at timestamptz not null default now()
);

alter table team_members enable row level security;
drop policy if exists "team_select_active" on team_members;
create policy "team_select_active" on team_members for select using (true);
drop policy if exists "team_write_admin" on team_members;
create policy "team_write_admin" on team_members for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- ---------- app_settings (key/value, e.g. waiter service charge) ----------
create table if not exists app_settings (
  key text primary key,
  value jsonb not null
);

alter table app_settings enable row level security;
drop policy if exists "settings_select_all" on app_settings;
create policy "settings_select_all" on app_settings for select using (true);
drop policy if exists "settings_write_admin" on app_settings;
create policy "settings_write_admin" on app_settings for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

insert into app_settings (key, value) values ('waiter_charge', '100')
  on conflict (key) do nothing;

-- ---------- lock orders once Delivered (belt-and-braces, on top of the UI lock) ----------
create or replace function prevent_edit_completed_order()
returns trigger
language plpgsql
as $$
begin
  if old.status = 'Delivered' and new.status is distinct from old.status then
    raise exception 'This order is already completed and its status can no longer be changed.';
  end if;
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_prevent_edit_completed_order on orders;
create trigger trg_prevent_edit_completed_order
  before update on orders
  for each row execute function prevent_edit_completed_order();

-- riders: give the admin update policy room to assign a rider even on
-- older orders (already covered by orders_update_admin from schema.sql)

-- default seed rider so the dropdown isn't empty on first load (optional, safe to delete)
insert into riders (name, phone, status)
  select 'Unassigned Rider', null, 'active'
  where not exists (select 1 from riders);
