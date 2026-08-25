-- ============================================================
-- Bhara Kahu Pizza Co. — Supabase backend schema
-- Run this whole file once in: Supabase Dashboard → SQL Editor → New query
-- Safe to re-run (uses "if not exists" / "on conflict do nothing").
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- TABLES ----------

create table if not exists menu_categories (
  id text primary key,
  name text not null,
  slug text not null unique,
  sort_order int not null default 0
);

create table if not exists menu_items (
  id text primary key default ('itm-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  category_id text references menu_categories(id) on delete set null,
  name text not null,
  description text,
  image text,
  is_bestseller boolean not null default false,
  status text not null default 'active' check (status in ('active', 'inactive')),
  base_price numeric not null check (base_price >= 0),
  sizes jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_type text not null check (discount_type in ('percentage', 'fixed')),
  discount_value numeric not null,
  minimum_order numeric not null default 0,
  expiry_date date,
  active boolean not null default true
);

create table if not exists restaurant_tables (
  table_number int primary key check (table_number > 0)
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_name text not null,
  phone text not null,
  order_type text not null check (order_type in ('delivery', 'takeaway', 'dine-in')),
  table_number int,
  service_type text check (service_type in ('self-service', 'waiter')),
  waiter_charge numeric not null default 0,
  rider_id uuid,
  address text,
  notes text,
  items jsonb not null,
  subtotal numeric not null,
  discount numeric not null default 0,
  coupon_code text,
  total numeric not null,
  status text not null default 'Pending'
    check (status in ('Pending', 'Confirmed', 'Preparing', 'Ready', 'Out For Delivery', 'Delivered', 'Cancelled')),
  user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists riders (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  photo text,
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

create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid unique references orders(id) on delete cascade,
  customer_name text not null,
  rating int not null check (rating between 1 and 5),
  review text not null,
  approved boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  designation text not null,
  photo text,
  sort_order int not null default 0,
  status text not null default 'active' check (status in ('active', 'inactive')),
  created_at timestamptz not null default now()
);

create table if not exists app_settings (
  key text primary key,
  value jsonb not null
);

-- ---------- ACCOUNTS & ROLES ----------
-- One row per Supabase Auth user. New sign-ups (customers, via the
-- public site) get role='customer' automatically via the trigger
-- below. Staff accounts are created in Supabase Dashboard →
-- Authentication → Users like before, then promoted to a staff role
-- here (or via the future staff-management admin screen).
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  phone text,
  role text not null default 'customer'
    check (role in ('customer', 'waiter', 'kitchen_staff', 'cashier', 'delivery_rider', 'manager', 'owner')),
  status text not null default 'active' check (status in ('active', 'suspended')),
  created_at timestamptz not null default now()
);

-- One account per phone number — a customer who already signed up
-- with a number can't create a second account with the same number.
-- Partial index so multiple blank/NULL phones (e.g. old rows) don't
-- collide with each other.
create unique index if not exists profiles_phone_unique_idx
  on profiles (phone) where phone is not null and phone <> '';

-- Lets the sign-up form check "is this phone already taken?" BEFORE
-- attempting to create the account, for a clean error message — the
-- unique index above is the real enforcement, this is just for UX.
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

-- Narrower than is_staff() — used to gate employee management
-- (adding staff, changing anyone's role/status) to the Owner only.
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

-- Auto-create a 'customer' profile row whenever someone signs up
-- through the public site's auth form.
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

-- A profile edit can never smuggle in a role or status change —
-- only the Owner can actually change those two columns (not even
-- other staff, so a waiter/manager account can't promote itself or
-- anyone else). Everyone can still update their own name/phone.
-- Exception: the create-employee Edge Function runs with the
-- service_role key (no auth.uid() of its own — it already verified
-- the caller is Owner itself before ever reaching this table), so it
-- must be allowed through too, or a brand-new employee's role would
-- silently get reset back to 'customer' right after being created.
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

-- Backfill: any auth user that already existed before this migration
-- (i.e. your existing admin login) becomes 'owner' automatically —
-- everyone signing up from now on defaults to 'customer' instead.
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

create table if not exists contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  message text not null,
  created_at timestamptz not null default now()
);

-- ---------- ROW LEVEL SECURITY ----------
-- Public site visitors use the anon key. Only signed-in admins
-- (created in Authentication → Users) can manage menu/tables/orders.

alter table menu_categories enable row level security;
alter table menu_items enable row level security;
alter table coupons enable row level security;
alter table restaurant_tables enable row level security;
alter table orders enable row level security;
alter table contact_messages enable row level security;
alter table riders enable row level security;
alter table team_members enable row level security;
alter table reviews enable row level security;
alter table profiles enable row level security;
alter table customer_addresses enable row level security;
alter table customer_favorites enable row level security;
alter table app_settings enable row level security;

-- menu_categories: everyone can read; only signed-in admins can write
drop policy if exists "menu_categories_select_all" on menu_categories;
create policy "menu_categories_select_all" on menu_categories for select using (true);
drop policy if exists "menu_categories_write_admin" on menu_categories;
create policy "menu_categories_write_admin" on menu_categories for all
  using (is_staff()) with check (is_staff());

-- menu_items: everyone can read (site shows only status='active' client-side);
-- only signed-in admins can add/edit/delete
drop policy if exists "menu_items_select_all" on menu_items;
create policy "menu_items_select_all" on menu_items for select using (true);
drop policy if exists "menu_items_write_admin" on menu_items;
create policy "menu_items_write_admin" on menu_items for all
  using (is_staff()) with check (is_staff());

-- coupons: everyone can read active coupons; only admins can write
drop policy if exists "coupons_select_active" on coupons;
create policy "coupons_select_active" on coupons for select using (true);
drop policy if exists "coupons_write_admin" on coupons;
create policy "coupons_write_admin" on coupons for all
  using (is_staff()) with check (is_staff());

-- restaurant_tables: everyone can read (needed at checkout); only admins can write
drop policy if exists "tables_select_all" on restaurant_tables;
create policy "tables_select_all" on restaurant_tables for select using (true);
drop policy if exists "tables_write_admin" on restaurant_tables;
create policy "tables_write_admin" on restaurant_tables for all
  using (is_staff()) with check (is_staff());

-- orders: anyone can place an order (insert); only signed-in admins can
-- browse/update the full orders list. Customers look up THEIR OWN order
-- through the find_order_public / get_order_by_number_public functions
-- below instead of querying this table directly.
drop policy if exists "orders_insert_public" on orders;
create policy "orders_insert_public" on orders for insert with check (true);
drop policy if exists "orders_select_admin" on orders;
create policy "orders_select_admin" on orders for select using (is_staff());
drop policy if exists "orders_update_admin" on orders;
create policy "orders_update_admin" on orders for update using (is_staff());

-- contact_messages: anyone can send a message; only admins can read them
drop policy if exists "contact_insert_public" on contact_messages;
create policy "contact_insert_public" on contact_messages for insert with check (true);
drop policy if exists "contact_select_admin" on contact_messages;
create policy "contact_select_admin" on contact_messages for select using (is_staff());

-- riders: admin only (used to assign/track delivery riders)
drop policy if exists "riders_all_admin" on riders;
create policy "riders_all_admin" on riders for all
  using (is_staff()) with check (is_staff());

-- reviews: public can see approved reviews (shown on the Home page);
-- admin can see + moderate all of them; inserts only happen through
-- the submit_review_public() function below, never directly
drop policy if exists "reviews_select_public" on reviews;
create policy "reviews_select_public" on reviews for select using (approved = true);
drop policy if exists "reviews_select_admin" on reviews;
create policy "reviews_select_admin" on reviews for select using (is_staff());
drop policy if exists "reviews_write_admin" on reviews;
create policy "reviews_write_admin" on reviews for all
  using (is_staff()) with check (is_staff());

-- profiles: everyone can see + edit their own row (role/status are
-- locked down by the trigger above, not by RLS); staff can see +
-- manage everyone's
drop policy if exists "profiles_select_own" on profiles;
create policy "profiles_select_own" on profiles for select using (auth.uid() = id);
drop policy if exists "profiles_update_own" on profiles;
create policy "profiles_update_own" on profiles for update using (auth.uid() = id);
drop policy if exists "profiles_insert_self" on profiles;
create policy "profiles_insert_self" on profiles for insert with check (auth.uid() = id);
-- Any staff member can VIEW the employee list (e.g. to assign a
-- rider); only the Owner can add/edit/suspend/change anyone's role.
drop policy if exists "profiles_all_staff" on profiles;
drop policy if exists "profiles_select_staff" on profiles;
create policy "profiles_select_staff" on profiles for select using (is_staff());
drop policy if exists "profiles_owner_manage" on profiles;
create policy "profiles_owner_manage" on profiles for all using (is_owner()) with check (is_owner());

-- customer_addresses / customer_favorites: a customer can only ever
-- see or touch their own rows
drop policy if exists "addresses_own" on customer_addresses;
create policy "addresses_own" on customer_addresses for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "favorites_own" on customer_favorites;
create policy "favorites_own" on customer_favorites for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- orders: a logged-in customer can see their OWN order history
-- (guest checkouts, where user_id is null, still only reachable via
-- the order-number+phone RPC functions, never by browsing)
drop policy if exists "orders_select_own" on orders;
create policy "orders_select_own" on orders for select using (auth.uid() = user_id);

-- team_members: everyone can read (shown on the public About page);
-- only admins can write
drop policy if exists "team_select_active" on team_members;
create policy "team_select_active" on team_members for select using (true);
drop policy if exists "team_write_admin" on team_members;
create policy "team_write_admin" on team_members for all
  using (is_staff()) with check (is_staff());

-- app_settings: everyone can read (e.g. waiter service charge is
-- needed at checkout); only admins can write
drop policy if exists "settings_select_all" on app_settings;
create policy "settings_select_all" on app_settings for select using (true);
drop policy if exists "settings_write_admin" on app_settings;
create policy "settings_write_admin" on app_settings for all
  using (is_staff()) with check (is_staff());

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

-- ---------- FUNCTIONS (for public order tracking) ----------
-- These run with elevated rights (security definer) so a customer can look
-- up their own order without the anon key being able to browse everyone's
-- orders. Order numbers are long/random, so this mirrors how most small
-- delivery sites do "track by order number" lookups.

create or replace function find_order_public(p_order_number text, p_phone text)
returns setof orders
language sql
security definer
set search_path = public
as $$
  select * from orders
  where lower(order_number) = lower(trim(p_order_number))
    and regexp_replace(phone, '[\s-]', '', 'g') = regexp_replace(p_phone, '[\s-]', '', 'g')
  limit 1;
$$;

create or replace function get_order_by_number_public(p_order_number text)
returns setof orders
language sql
security definer
set search_path = public
as $$
  select * from orders
  where lower(order_number) = lower(trim(p_order_number))
  limit 1;
$$;

-- Lets a customer leave a review for THEIR OWN order, and only once
-- it's actually Delivered — order number + phone must match, exactly
-- like the tracking lookup above. Re-submitting updates their existing
-- review instead of creating a duplicate (order_id is unique).
create or replace function submit_review_public(
  p_order_number text,
  p_phone text,
  p_rating int,
  p_review text
)
returns setof reviews
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_customer_name text;
begin
  select o.id, o.customer_name into v_order_id, v_customer_name
  from orders o
  where lower(o.order_number) = lower(trim(p_order_number))
    and regexp_replace(o.phone, '[\s-]', '', 'g') = regexp_replace(p_phone, '[\s-]', '', 'g')
    and o.status = 'Delivered';

  if v_order_id is null then
    raise exception 'Order not found or not yet delivered.';
  end if;

  if p_rating < 1 or p_rating > 5 then
    raise exception 'Rating must be between 1 and 5.';
  end if;

  return query
  insert into reviews (order_id, customer_name, rating, review)
  values (v_order_id, v_customer_name, p_rating, p_review)
  on conflict (order_id) do update
    set rating = excluded.rating, review = excluded.review, approved = true
  returning *;
end;
$$;

grant execute on function find_order_public(text, text) to anon, authenticated;
grant execute on function get_order_by_number_public(text) to anon, authenticated;
grant execute on function submit_review_public(text, text, int, text) to anon, authenticated;

-- ---------- REALTIME (optional, powers live order status updates) ----------
alter publication supabase_realtime add table orders;

-- ============================================================
-- SEED DATA — starter menu, categories, coupons, and dine-in
-- tables so the site isn't empty on first load. Safe to re-run.
-- ============================================================

-- menu_categories seed
insert into menu_categories (id, name, slug, sort_order) values ('cat-crunchy-chicken', 'Crunchy Chicken', 'crunchy-chicken', 0) on conflict (id) do nothing;
insert into menu_categories (id, name, slug, sort_order) values ('cat-starters', 'Starters', 'starters', 1) on conflict (id) do nothing;
insert into menu_categories (id, name, slug, sort_order) values ('cat-classic-pizzas', 'Classic Pizzas', 'classic-pizzas', 2) on conflict (id) do nothing;
insert into menu_categories (id, name, slug, sort_order) values ('cat-crown-crust', 'Crown Crust', 'crown-crust', 3) on conflict (id) do nothing;
insert into menu_categories (id, name, slug, sort_order) values ('cat-special-pizzas', 'Special Pizzas', 'special-pizzas', 4) on conflict (id) do nothing;
insert into menu_categories (id, name, slug, sort_order) values ('cat-stuff-crust', 'Stuff Crust', 'stuff-crust', 5) on conflict (id) do nothing;
insert into menu_categories (id, name, slug, sort_order) values ('cat-pastas', 'Pastas', 'pastas', 6) on conflict (id) do nothing;
insert into menu_categories (id, name, slug, sort_order) values ('cat-fries-fiesta', 'Fries Fiesta', 'fries-fiesta', 7) on conflict (id) do nothing;
insert into menu_categories (id, name, slug, sort_order) values ('cat-sandwiches', 'Sandwiches', 'sandwiches', 8) on conflict (id) do nothing;
insert into menu_categories (id, name, slug, sort_order) values ('cat-deal-station', 'Deal Station', 'deal-station', 9) on conflict (id) do nothing;
insert into menu_categories (id, name, slug, sort_order) values ('cat-platters', 'Platters', 'platters', 10) on conflict (id) do nothing;
insert into menu_categories (id, name, slug, sort_order) values ('cat-specials', 'Specials', 'specials', 11) on conflict (id) do nothing;
insert into menu_categories (id, name, slug, sort_order) values ('cat-super-combos', 'Super Combos', 'super-combos', 12) on conflict (id) do nothing;
insert into menu_categories (id, name, slug, sort_order) values ('cat-fried-chicken', 'Fried Chicken', 'fried-chicken', 13) on conflict (id) do nothing;
insert into menu_categories (id, name, slug, sort_order) values ('cat-burger-zone', 'Burger Zone', 'burger-zone', 14) on conflict (id) do nothing;
insert into menu_categories (id, name, slug, sort_order) values ('cat-sides', 'Sides', 'sides', 15) on conflict (id) do nothing;
insert into menu_categories (id, name, slug, sort_order) values ('cat-beverages', 'Beverages', 'beverages', 16) on conflict (id) do nothing;
insert into menu_categories (id, name, slug, sort_order) values ('cat-dips', 'Dips', 'dips', 17) on conflict (id) do nothing;
insert into menu_categories (id, name, slug, sort_order) values ('cat-extras-toppings', 'Extras / Toppings', 'extras-toppings', 18) on conflict (id) do nothing;

-- menu_items seed
insert into menu_items (id, category_id, name, description, image, is_bestseller, status, base_price, sizes) values ('itm-classic-chicken-tikka', 'cat-classic-pizzas', 'Chicken Tikka Pizza', 'Marinated chicken tikka, onions, and green peppers over a tandoori-spiced tomato base.', '/images/menu/chicken-tikka-pizza.jpg', true, 'active', 799, '[{"id":"regular","label":"Regular","priceDelta":0},{"id":"large","label":"Large","priceDelta":400},{"id":"xlarge","label":"X-Large","priceDelta":750}]'::jsonb) on conflict (id) do nothing;
insert into menu_items (id, category_id, name, description, image, is_bestseller, status, base_price, sizes) values ('itm-classic-fajita', 'cat-classic-pizzas', 'Chicken Fajita Pizza', 'Grilled fajita chicken, bell peppers, and red onion with a smoky chipotle drizzle.', '/images/menu/chicken-fajita-pizza.jpg', false, 'active', 799, '[{"id":"regular","label":"Regular","priceDelta":0},{"id":"large","label":"Large","priceDelta":400},{"id":"xlarge","label":"X-Large","priceDelta":750}]'::jsonb) on conflict (id) do nothing;
insert into menu_items (id, category_id, name, description, image, is_bestseller, status, base_price, sizes) values ('itm-classic-margherita', 'cat-classic-pizzas', 'Margherita Pizza', 'San Marzano tomato sauce, fresh mozzarella, and basil on a hand-stretched crust.', '/images/menu/margherita-pizza.jpg', false, 'active', 699, '[{"id":"regular","label":"Regular","priceDelta":0},{"id":"large","label":"Large","priceDelta":400},{"id":"xlarge","label":"X-Large","priceDelta":750}]'::jsonb) on conflict (id) do nothing;
insert into menu_items (id, category_id, name, description, image, is_bestseller, status, base_price, sizes) values ('itm-special-behari-boti', 'cat-special-pizzas', 'Behari Boti Pizza', 'Char-grilled behari boti, sautéed onions, and mint chutney swirl on a spiced base.', '/images/menu/behari-boti-pizza.jpg', true, 'active', 949, '[{"id":"regular","label":"Regular","priceDelta":0},{"id":"large","label":"Large","priceDelta":450},{"id":"xlarge","label":"X-Large","priceDelta":850}]'::jsonb) on conflict (id) do nothing;
insert into menu_items (id, category_id, name, description, image, is_bestseller, status, base_price, sizes) values ('itm-special-malai-boti', 'cat-special-pizzas', 'Malai Boti Supreme', 'Creamy malai boti, jalapeños, and extra mozzarella with a garlic cream base.', '/images/menu/malai-boti-pizza.jpg', false, 'active', 949, '[{"id":"regular","label":"Regular","priceDelta":0},{"id":"large","label":"Large","priceDelta":450},{"id":"xlarge","label":"X-Large","priceDelta":850}]'::jsonb) on conflict (id) do nothing;
insert into menu_items (id, category_id, name, description, image, is_bestseller, status, base_price, sizes) values ('itm-crown-cheese', 'cat-crown-crust', 'Cheese Crown Crust', 'Classic toppings ringed by a golden crust crown stuffed with molten mozzarella.', '/images/menu/crown-crust-cheese.jpg', true, 'active', 1099, '[{"id":"regular","label":"Regular","priceDelta":0},{"id":"large","label":"Large","priceDelta":450},{"id":"xlarge","label":"X-Large","priceDelta":850}]'::jsonb) on conflict (id) do nothing;
insert into menu_items (id, category_id, name, description, image, is_bestseller, status, base_price, sizes) values ('itm-stuff-crust-chicken', 'cat-stuff-crust', 'Chicken Stuff Crust', 'Chicken tikka pizza with a cheese-stuffed crust edge, baked until it pulls.', '/images/menu/stuff-crust-chicken.jpg', false, 'active', 999, '[{"id":"regular","label":"Regular","priceDelta":0},{"id":"large","label":"Large","priceDelta":450},{"id":"xlarge","label":"X-Large","priceDelta":850}]'::jsonb) on conflict (id) do nothing;
insert into menu_items (id, category_id, name, description, image, is_bestseller, status, base_price, sizes) values ('itm-starter-garlic-bread', 'cat-starters', 'Cheese Garlic Bread', 'Toasted garlic bread loaded with mozzarella and oregano.', '/images/menu/garlic-bread.jpg', true, 'active', 399, '[]'::jsonb) on conflict (id) do nothing;
insert into menu_items (id, category_id, name, description, image, is_bestseller, status, base_price, sizes) values ('itm-starter-nuggets', 'cat-starters', 'Chicken Nuggets (6 pcs)', 'Golden-fried chicken nuggets served with a dip of your choice.', '/images/menu/chicken-nuggets.jpg', false, 'active', 449, '[]'::jsonb) on conflict (id) do nothing;
insert into menu_items (id, category_id, name, description, image, is_bestseller, status, base_price, sizes) values ('itm-crunchy-wings', 'cat-crunchy-chicken', 'Crunchy Hot Wings (6 pcs)', 'Double-fried wings tossed in a peri-peri glaze.', '/images/menu/hot-wings.jpg', true, 'active', 549, '[]'::jsonb) on conflict (id) do nothing;
insert into menu_items (id, category_id, name, description, image, is_bestseller, status, base_price, sizes) values ('itm-pasta-alfredo', 'cat-pastas', 'Chicken Alfredo Pasta', 'Penne tossed in a creamy alfredo sauce with grilled chicken strips.', '/images/menu/alfredo-pasta.jpg', false, 'active', 649, '[]'::jsonb) on conflict (id) do nothing;
insert into menu_items (id, category_id, name, description, image, is_bestseller, status, base_price, sizes) values ('itm-fries-loaded', 'cat-fries-fiesta', 'Loaded Cheese Fries', 'Crispy fries topped with melted cheddar, jalapeños, and a smoky drizzle.', '/images/menu/loaded-fries.jpg', true, 'active', 449, '[]'::jsonb) on conflict (id) do nothing;
insert into menu_items (id, category_id, name, description, image, is_bestseller, status, base_price, sizes) values ('itm-sandwich-club', 'cat-sandwiches', 'Grilled Chicken Club', 'Triple-layer sandwich with grilled chicken, cheese, and house sauce.', '/images/menu/club-sandwich.jpg', false, 'active', 499, '[]'::jsonb) on conflict (id) do nothing;
insert into menu_items (id, category_id, name, description, image, is_bestseller, status, base_price, sizes) values ('itm-deal-solo', 'cat-deal-station', 'Solo Deal', '1 Regular pizza + 1 can of drink — built for a solo craving.', '/images/menu/solo-deal.jpg', true, 'active', 899, '[]'::jsonb) on conflict (id) do nothing;
insert into menu_items (id, category_id, name, description, image, is_bestseller, status, base_price, sizes) values ('itm-deal-family', 'cat-deal-station', 'Family Deal', '2 Large pizzas + garlic bread + 1.5L drink — feeds 4-5.', '/images/menu/family-deal.jpg', true, 'active', 2799, '[]'::jsonb) on conflict (id) do nothing;
insert into menu_items (id, category_id, name, description, image, is_bestseller, status, base_price, sizes) values ('itm-platter-grand', 'cat-platters', 'Grand Platter', 'Wings, nuggets, fries, and a dip trio — built for sharing.', '/images/menu/grand-platter.jpg', false, 'active', 1899, '[]'::jsonb) on conflict (id) do nothing;
insert into menu_items (id, category_id, name, description, image, is_bestseller, status, base_price, sizes) values ('itm-special-of-the-house', 'cat-specials', 'Chef''s Special Pizza', 'Rotating chef special — ask in-store for today''s build.', '/images/menu/chefs-special.jpg', false, 'active', 999, '[{"id":"regular","label":"Regular","priceDelta":0},{"id":"large","label":"Large","priceDelta":450},{"id":"xlarge","label":"X-Large","priceDelta":850}]'::jsonb) on conflict (id) do nothing;
insert into menu_items (id, category_id, name, description, image, is_bestseller, status, base_price, sizes) values ('itm-combo-duo', 'cat-super-combos', 'Duo Combo', '1 Large pizza + 4 pc wings + 1L drink.', '/images/menu/duo-combo.jpg', true, 'active', 2199, '[]'::jsonb) on conflict (id) do nothing;
insert into menu_items (id, category_id, name, description, image, is_bestseller, status, base_price, sizes) values ('itm-fried-bucket', 'cat-fried-chicken', 'Fried Chicken Bucket (8 pcs)', 'Crispy fried chicken, hand-breaded and double-fried for crunch.', '/images/menu/fried-chicken-bucket.jpg', true, 'active', 1699, '[]'::jsonb) on conflict (id) do nothing;
insert into menu_items (id, category_id, name, description, image, is_bestseller, status, base_price, sizes) values ('itm-burger-zinger', 'cat-burger-zone', 'Zinger Burger', 'Crispy chicken fillet, lettuce, and mayo in a toasted bun.', '/images/menu/zinger-burger.jpg', true, 'active', 459, '[]'::jsonb) on conflict (id) do nothing;
insert into menu_items (id, category_id, name, description, image, is_bestseller, status, base_price, sizes) values ('itm-side-coleslaw', 'cat-sides', 'Coleslaw', 'Crisp, creamy house-made coleslaw.', '/images/menu/coleslaw.jpg', false, 'active', 199, '[]'::jsonb) on conflict (id) do nothing;
insert into menu_items (id, category_id, name, description, image, is_bestseller, status, base_price, sizes) values ('itm-bev-cola', 'cat-beverages', 'Soft Drink (500ml)', 'Chilled regular or diet options available.', '/images/menu/soft-drink.jpg', false, 'active', 150, '[]'::jsonb) on conflict (id) do nothing;
insert into menu_items (id, category_id, name, description, image, is_bestseller, status, base_price, sizes) values ('itm-dip-garlic-mayo', 'cat-dips', 'Garlic Mayo Dip', 'House-made roasted garlic mayo.', '/images/menu/garlic-dip.jpg', false, 'active', 99, '[]'::jsonb) on conflict (id) do nothing;
insert into menu_items (id, category_id, name, description, image, is_bestseller, status, base_price, sizes) values ('itm-extra-cheese-item', 'cat-extras-toppings', 'Extra Cheese Portion', 'Add-on mozzarella portion for any pizza.', '/images/menu/extra-cheese.jpg', false, 'active', 149, '[]'::jsonb) on conflict (id) do nothing;

-- coupons seed
insert into coupons (code, discount_type, discount_value, minimum_order, expiry_date, active) values ('WELCOME10', 'percentage', 10, 1000, '2026-12-31', true) on conflict (code) do nothing;
insert into coupons (code, discount_type, discount_value, minimum_order, expiry_date, active) values ('FLAT150', 'fixed', 150, 1500, '2026-12-31', true) on conflict (code) do nothing;

-- default dine-in tables (1-10) seed
insert into restaurant_tables (table_number) select generate_series(1,10) on conflict (table_number) do nothing;

-- default waiter-service charge (admin-editable in /admin/settings)
insert into app_settings (key, value) values ('waiter_charge', '100') on conflict (key) do nothing;
insert into app_settings (key, value) values ('shop_logo', '""') on conflict (key) do nothing;
insert into app_settings (key, value) values ('business_profile', '{}'::jsonb) on conflict (key) do nothing;

-- ---------- STORAGE (image uploads from the admin panel) ----------
-- One public bucket for menu photos, team photos, and the shop logo.
-- Public bucket = anyone can VIEW the images (needed — they show on
-- the public site); only a signed-in admin can upload/replace/delete.
insert into storage.buckets (id, name, public) values ('images', 'images', true)
  on conflict (id) do nothing;

drop policy if exists "images_public_read" on storage.objects;
create policy "images_public_read" on storage.objects for select
  using (bucket_id = 'images');

drop policy if exists "images_admin_insert" on storage.objects;
create policy "images_admin_insert" on storage.objects for insert
  with check (bucket_id = 'images' and is_staff());

drop policy if exists "images_admin_update" on storage.objects;
create policy "images_admin_update" on storage.objects for update
  using (bucket_id = 'images' and is_staff());

drop policy if exists "images_admin_delete" on storage.objects;
create policy "images_admin_delete" on storage.objects for delete
  using (bucket_id = 'images' and is_staff());
