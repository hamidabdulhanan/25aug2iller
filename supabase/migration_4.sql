-- ============================================================
-- Migration 4 — run this in Supabase Dashboard → SQL Editor if
-- you already ran schema.sql before this update. Safe to re-run.
-- Adds: rider photos, customer reviews (tied to delivered orders),
-- and a full business profile (phone/WhatsApp/socials/map location).
-- ============================================================

alter table riders add column if not exists photo text;

create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid unique references orders(id) on delete cascade,
  customer_name text not null,
  rating int not null check (rating between 1 and 5),
  review text not null,
  approved boolean not null default true,
  created_at timestamptz not null default now()
);

alter table reviews enable row level security;
drop policy if exists "reviews_select_public" on reviews;
create policy "reviews_select_public" on reviews for select using (approved = true);
drop policy if exists "reviews_select_admin" on reviews;
create policy "reviews_select_admin" on reviews for select using (auth.role() = 'authenticated');
drop policy if exists "reviews_write_admin" on reviews;
create policy "reviews_write_admin" on reviews for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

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

grant execute on function submit_review_public(text, text, int, text) to anon, authenticated;

insert into app_settings (key, value) values ('business_profile', '{}'::jsonb) on conflict (key) do nothing;
