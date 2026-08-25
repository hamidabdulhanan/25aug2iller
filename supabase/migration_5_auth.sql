-- ============================================================
-- Migration 5 — run this in Supabase Dashboard → SQL Editor if
-- you already ran schema.sql before customer accounts/RBAC existed.
-- Safe to re-run.
--
-- IMPORTANT SECURITY CHANGE: until now every "admin-only" policy in
-- this project checked auth.role() = 'authenticated' — meaning ANY
-- signed-in Supabase Auth user was treated as an admin. That was
-- fine while only your one staff account existed, but this
-- migration adds real customer sign-up, so it replaces every one of
-- those checks with is_staff() — a proper role check backed by a new
-- `profiles` table. Your existing admin login is automatically
-- backfilled to role='owner' below; every NEW sign-up defaults to
-- role='customer' and can never promote themselves (enforced by a
-- trigger, not just the UI).
-- ============================================================

alter table orders add column if not exists user_id uuid references auth.users(id) on delete set null;

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  phone text,
  role text not null default 'customer'
    check (role in ('customer', 'waiter', 'kitchen_staff', 'cashier', 'delivery_rider', 'manager', 'owner')),
  status text not null default 'active' check (status in ('active', 'suspended')),
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;

create or replace function is_staff()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from profiles p
    where p.id = auth.uid() and p.role <> 'customer' and p.status = 'active'
  );
$$;

grant execute on function is_staff() to anon, authenticated;

create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, phone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', ''),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

create or replace function prevent_role_self_escalation()
returns trigger
language plpgsql
as $$
begin
  if not is_staff() then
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

-- backfill: your existing admin login(s) become 'owner'
insert into profiles (id, name, role)
select u.id, coalesce(u.email, 'Staff'), 'owner'
from auth.users u
left join profiles p on p.id = u.id
where p.id is null;

create table if not exists customer_addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null default 'Home',
  address text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists customer_favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  menu_item_id text not null references menu_items(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, menu_item_id)
);

alter table customer_addresses enable row level security;
alter table customer_favorites enable row level security;

drop policy if exists "profiles_select_own" on profiles;
create policy "profiles_select_own" on profiles for select using (auth.uid() = id);
drop policy if exists "profiles_update_own" on profiles;
create policy "profiles_update_own" on profiles for update using (auth.uid() = id);
drop policy if exists "profiles_insert_self" on profiles;
create policy "profiles_insert_self" on profiles for insert with check (auth.uid() = id);
drop policy if exists "profiles_all_staff" on profiles;
create policy "profiles_all_staff" on profiles for all using (is_staff()) with check (is_staff());

drop policy if exists "addresses_own" on customer_addresses;
create policy "addresses_own" on customer_addresses for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "favorites_own" on customer_favorites;
create policy "favorites_own" on customer_favorites for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "orders_select_own" on orders;
create policy "orders_select_own" on orders for select using (auth.uid() = user_id);

-- Re-point every existing "admin-only" policy at is_staff() instead
-- of the old, overly-broad auth.role() = 'authenticated' check.
drop policy if exists "menu_categories_write_admin" on menu_categories;
create policy "menu_categories_write_admin" on menu_categories for all
  using (is_staff()) with check (is_staff());

drop policy if exists "menu_items_write_admin" on menu_items;
create policy "menu_items_write_admin" on menu_items for all
  using (is_staff()) with check (is_staff());

drop policy if exists "coupons_write_admin" on coupons;
create policy "coupons_write_admin" on coupons for all
  using (is_staff()) with check (is_staff());

drop policy if exists "tables_write_admin" on restaurant_tables;
create policy "tables_write_admin" on restaurant_tables for all
  using (is_staff()) with check (is_staff());

drop policy if exists "orders_select_admin" on orders;
create policy "orders_select_admin" on orders for select using (is_staff());
drop policy if exists "orders_update_admin" on orders;
create policy "orders_update_admin" on orders for update using (is_staff());

drop policy if exists "contact_select_admin" on contact_messages;
create policy "contact_select_admin" on contact_messages for select using (is_staff());

drop policy if exists "riders_all_admin" on riders;
create policy "riders_all_admin" on riders for all
  using (is_staff()) with check (is_staff());

drop policy if exists "reviews_select_admin" on reviews;
create policy "reviews_select_admin" on reviews for select using (is_staff());
drop policy if exists "reviews_write_admin" on reviews;
create policy "reviews_write_admin" on reviews for all
  using (is_staff()) with check (is_staff());

drop policy if exists "team_write_admin" on team_members;
create policy "team_write_admin" on team_members for all
  using (is_staff()) with check (is_staff());

drop policy if exists "settings_write_admin" on app_settings;
create policy "settings_write_admin" on app_settings for all
  using (is_staff()) with check (is_staff());

drop policy if exists "images_admin_insert" on storage.objects;
create policy "images_admin_insert" on storage.objects for insert
  with check (bucket_id = 'images' and is_staff());
drop policy if exists "images_admin_update" on storage.objects;
create policy "images_admin_update" on storage.objects for update
  using (bucket_id = 'images' and is_staff());
drop policy if exists "images_admin_delete" on storage.objects;
create policy "images_admin_delete" on storage.objects for delete
  using (bucket_id = 'images' and is_staff());
