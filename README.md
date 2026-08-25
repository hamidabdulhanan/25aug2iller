# Pizza Restaurant Website & Ordering System

A production-ready, mobile-first pizza restaurant site built with
**React + Vite + Tailwind CSS v4**, backed by a real **Supabase**
backend (Postgres + Auth + Row Level Security). The whole app talks
to the database only through `src/services/` — pages/components never
touch Supabase directly.

## Backend setup (do this first — the app won't run without it)

1. **Create a project** at [supabase.com](https://supabase.com) (free tier is enough).
2. **Run the schema**: Supabase Dashboard → SQL Editor → New query →
   paste the entire contents of `supabase/schema.sql` → Run. This
   creates every table, Row Level Security policy, and the starter
   menu/categories/coupons/tables seed data in one go. Safe to re-run.
   (Already ran schema.sql before? Just run `supabase/migration_2.sql`,
   `supabase/migration_3_storage.sql`, `supabase/migration_4.sql`, and
   `supabase/migration_5_auth.sql` in that order the same way — they
   add the newer features incrementally: riders/team/waiter-charge/
   order-lock, then image uploads, then categories-admin/reviews/
   rider-photos/business-profile, then customer accounts + roles.)
3. **Create your admin login**: Dashboard → Authentication → Users →
   Add user. Use a real email + password — this is what you'll log
   into `/admin` with. This account is automatically treated as the
   `owner` role once you run the schema (see "Customer accounts"
   below) — there's still no public sign-up form for staff, on purpose.
4. **Copy your API keys**: Dashboard → Project Settings → API. Copy
   `.env.example` to `.env` in the project root and fill in
   `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.

   ⚠️ **Order matters**: run step 2 (the schema) *before* step 3
   (creating your admin login) if this is a fresh project — the
   schema's backfill only promotes accounts that already exist at
   that moment. If you create an admin account *after* already
   running the schema (or want to promote any account to staff later —
   e.g. a future manager or cashier login), just run this once in the
   SQL Editor, swapping in their email:
   ```sql
   update profiles set role = 'owner'
   where id = (select id from auth.users where email = 'the-email@example.com');
   ```
   (Use `'manager'`, `'waiter'`, `'cashier'`, `'kitchen_staff'`, or
   `'delivery_rider'` instead of `'owner'` for other staff roles once
   those dashboards exist.)
5. **Run it**:

```bash
npm install
npm run dev      # local dev server
npm run build    # production build -> dist/
```

Every table lives in Supabase: menu_categories, menu_items, coupons,
restaurant_tables, orders, contact_messages, riders, team_members,
app_settings. Row Level Security means: anyone can browse the menu and
place an order/message, but only your signed-in admin account can see
the order list, contact messages, or edit the menu/tables/riders/team —
enforced by the database itself, not just hidden in the UI.

## What's new in this update

- **Customer accounts** — Sign Up / Login / Forgot Password / Reset
  Password, all real Supabase Auth. A "Login / Account" button now
  sits in the navbar (desktop, top-right) and inside the mobile menu —
  the old footer "Admin" link has been removed (admin access still
  works at `/admin/login`, it's just no longer publicly advertised).
- **Customer Dashboard** (`/account`) — Profile (name/phone, editable),
  Order History with a one-click **Reorder** button, Saved Addresses
  (Home/Office/Custom, with a default), and Favorites (tap the heart
  on any menu item).
- **Role-based security (RBAC) foundation** — every account now has a
  role in a new `profiles` table (`customer`, `waiter`, `kitchen_staff`,
  `cashier`, `delivery_rider`, `manager`, `owner`). Your existing admin
  login is automatically promoted to `owner`. All the "admin-only"
  database rules that used to just check "is anyone logged in?" now
  check the actual role — so a customer account can never read or
  write admin data, even by inspecting network requests. New sign-ups
  default to `customer` and can never self-promote (enforced in the
  database, not just the UI).
- **Guest checkout still works exactly as before** — logging in is
  optional. If a customer *is* logged in when they place an order, it
  gets silently linked to their account so it shows up in their Order
  History; if not, it's a normal guest order.
- Waiter / Kitchen / Cashier / Delivery-Rider / Manager dashboards are
  intentionally **not** built yet — the role system above is the
  foundation for them, but each is a substantial feature on its own
  and is planned as a separate follow-up phase.

## What's new in this update

- **Owner can add Employees directly from the admin panel** — no more
  manually creating staff accounts in Supabase Dashboard. Go to
  `/admin/employees` (Owner only), click **Add New Employee**, and
  set their name, email, phone, password, and role (Manager, Waiter,
  Kitchen Staff, Cashier, or Delivery Rider) right there — they can
  log in immediately with the exact password you set.
  - **Requires a one-time deploy step** (creating a login account with
    a chosen password for someone else needs Supabase's admin
    privileges, which can only run on a server, never in the browser):
    1. Install the [Supabase CLI](https://supabase.com/docs/guides/cli) if you haven't already.
    2. `supabase login`
    3. `supabase link --project-ref YOUR_PROJECT_REF` (find this in your Supabase project URL)
    4. `supabase functions deploy create-employee`
    That's it — no extra secrets to set, Supabase automatically gives
    the function what it needs. Do this once; after that, adding
    employees works entirely from the Owner's admin panel.
  - Run `supabase/migration_7_employees.sql` in the SQL Editor first
    if you already ran `schema.sql` before this feature existed.
- Every employee's role is locked to exactly what the Owner assigned
  — they only ever see the admin sections relevant to their job
  (enforced both in the sidebar and by blocking direct URL access to
  sections they're not allowed in), and only the Owner can change
  anyone's role or suspend an account (not even other staff).

## Earlier updates

- **Menu categories are admin-managed** (`/admin/categories`) — add,
  rename, or delete categories (Pizzas, Soft Drinks, Wraps, Deals,
  etc). They show up immediately as filter pills on the public Menu
  page and in the category dropdown when adding a menu item.
- **Customer reviews** — once an order reaches "Delivered", the
  customer sees a star-rating + review form (on the Order Confirmation
  and Track Order pages). It's tied to their specific order (verified
  by order number + phone, same as tracking) so only real customers
  can leave one. Approved reviews show on the Home page; moderate them
  at `/admin/reviews` (hide/delete).
- **Rider photos** — `/admin/riders` now has a photo upload per rider.
- **Full Business Profile settings** (`/admin/settings`) — business
  name, contact phone, WhatsApp number, Facebook/Instagram/TikTok
  links, and shop latitude/longitude, all in one form. These flow
  live into the site header, footer, WhatsApp chat button, Contact
  page, and the embedded Google Map — no code edits needed. Latitude/
  longitude also power a live map preview right in the settings form.

## Customer Accounts (Phase 1 of the role-based system)

Real customer sign-up/login is now live, sitting on top of a proper
role system so this can grow into staff dashboards later without a
rewrite:

- **Login / Account button** — top-right on desktop, inside the
  mobile menu on phones. Signed-out visitors go to `/login`; signed-in
  customers go straight to `/account`.
- **Customer Dashboard** (`/account`) — Profile (name/phone, email is
  read-only), Order History with a one-click **Reorder** button,
  Saved Addresses (Home/Office/Custom, with a default), and Favorites
  (tap the heart on any menu card).
- **Full auth flow** — Sign Up, Login, Logout, Remember Me (a real
  implementation: unchecked = session-only, cleared when the browser
  closes), Forgot Password, Reset Password, protected `/account`
  routes.
- **Guest checkout still works** — logging in is optional; orders
  placed while signed in are automatically linked to that account so
  they show up in Order History, but nobody is forced to create an
  account to order.
- **Admin access relocated** — the "Admin" link is no longer in the
  footer (per your request). Staff still reach it directly at
  `/admin/login`.

### The role system underneath

Every account now has a `profiles.role`: `customer`, `waiter`,
`kitchen_staff`, `cashier`, `delivery_rider`, `manager`, or `owner`.
New public sign-ups always default to `customer` and **cannot promote
themselves** — that's enforced by a database trigger, not just the
UI. Your existing admin login was automatically upgraded to `owner`
by the migration. This is the foundation the later phases (Waiter,
Kitchen, Cashier, Rider, Owner dashboards) will plug into — ask
whenever you're ready to move to the next one.

⚠️ **Security note if you already had this project running:** every
"admin-only" rule used to just check "is someone logged in?" — fine
when only you had an account. Now that real customers can sign up,
that check has been replaced everywhere with a real role check. Run
`supabase/migration_5_auth.sql` (or the full `schema.sql` on a new
project) to apply it — see setup steps above.

## Image uploads (menu photos, team photos, shop logo)

No more typing image paths — the admin panel has real "Upload Photo"
buttons everywhere a picture is needed:

- **Menu item photos** — `/admin/menu` → Add/Edit Item
- **Team member photos** — `/admin/team` → Add/Edit Member
- **Shop logo** — `/admin/settings` (shows in the site header)

These upload straight to a public Supabase Storage bucket called
`images` — created automatically by `schema.sql` (or run
`supabase/migration_3_storage.sql` if you already set up your project
before this feature existed). Anyone can view the images; only your
signed-in admin account can upload/replace/delete them.

## What's new in this update

- **Fully responsive admin panel** — the sidebar collapses into a
  slide-over menu with a hamburger button below the `lg` breakpoint.
- **Dine-in Self Service vs Waiter Service** — at checkout, dine-in
  customers now pick one. Waiter Service adds a surcharge that's
  editable anytime at `/admin/settings` (defaults to Rs 100). Each
  order stores the charge that was actually in effect at the time, so
  changing the setting later never rewrites past orders.
- **Team management** (`/admin/team`) — add/edit/remove staff profiles
  (name, designation, photo path); they show up live on the public
  About page under "Meet The Team".
- **Delivery riders** (`/admin/riders`) — add riders, and assign one
  to each delivery order from the Orders page. The Dashboard shows how
  many orders each rider completed on any given day.
- **Locked order status** — once an order reaches "Delivered" its
  status can no longer be changed, enforced both in the UI (dropdown
  is replaced with a "Locked" badge) and in the database itself (an
  update trigger rejects the change even via direct API calls).
- **Admin Dashboard** (`/admin`, now the default admin page) — today's
  order counts (total, cancelled, dine-in, delivery, takeaway,
  revenue), plus a calendar: click any date to see that day's full
  breakdown, including orders completed per rider.
- **"Order Ready" alert on the customer's device** — while a customer
  keeps the Order Confirmation or Track Order page open, the app polls
  their order every 10 seconds and plays a chime + shows a banner the
  moment the status changes (e.g. "Your order is ready!"). This is
  polling-based, not a true push notification — a real push-to-phone
  system needs a separate backend (VAPID/FCM) that's a bigger addition;
  this works with zero extra setup as long as the tab is open.

## Folder structure

```
src/
  components/
    layout/     Navbar, Footer, MobileOrderBar, WhatsAppButton, BackToTop, MenuDrawer
    ui/         Button, Card, Badge, StarRating, SectionHeading, ImageWithFallback, CrustDivider...
    home/       Hero, DealsStrip, BestSellers, WhyChooseUs, ReviewsSection, FoodGallery, BranchLocation
    menu/       SearchBar, CategoryFilter, SortDropdown, MenuItemCard
    product/    ProductGallery, VariantSelector, AddonsSelector, QuantitySelector
    cart/       CartItem, CartSummary
    checkout/   CheckoutForm, CouponInput
    order/      OrderStatusBadge, OrderTracker
    about/      StoryBlock, TeamSection
    contact/    ContactForm, HoursTable
    seo/        SEO.jsx (meta/OG/Twitter/canonical/schema)
  pages/        One file per route, composes components only
  context/      CartContext (React Context + useReducer, persisted)
  services/     orderService, contactService — the backend swap point
  data/         Mock tables (menu, toppings, coupons, business info)
  utils/        formatCurrency, cartLine builder
```

Every file has a single responsibility; pages only compose
components, components don't reach into unrelated data.

## Before you launch — replace these

The brief explicitly forbids Lorem Ipsum, fake reviews, and fake
team members. Since real business data wasn't provided, these are
left as clearly-marked gaps rather than invented content:

- **`src/data/business.js`** — confirm the real brand name, email,
  exact street address, and real social links (phone/hours/branch
  name were given and are already correct).
- **`src/data/menuItems.js`** — swap in real menu items, prices, and
  descriptions (categories match the brief exactly; item content is
  starter/sample).
- **`src/data/reviews.js`** and **`src/data/teamMembers.js`** — left
  intentionally empty; both sections render a tasteful empty state
  until real data is added.
- **Photography** — every image path (e.g. `/images/menu/margherita-pizza.jpg`)
  is wired up and will render automatically once you drop real files
  into `public/images/...` using the same paths. Until then,
  `ImageWithFallback` shows a placeholder instead of a broken-image icon.
- **`src/components/seo/SEO.jsx`** — set `SITE_URL` to your real domain.
- **`public/sitemap.xml`** / **`public/robots.txt`** — update the domain.

## Admin panel

A basic admin panel is included at `/admin` to view/manage orders and
contact messages placed through the site.

- **Login:** go to `/admin/login` (also linked from the footer) and
  sign in with the email/password you created in Supabase
  Authentication → Users (step 3 above). Real session-based auth —
  Row Level Security blocks orders/messages from anyone not signed in.
- **Orders tab (`/admin`):** lists every order placed (stored in the
  `orders` table via `orderService`), with a dropdown to update status
  through the same lifecycle as the customer-facing tracker (Pending
  → Confirmed → Preparing → Out For Delivery → Delivered/Cancelled).
  Each order shows its type (Delivery/Takeaway/Dine In) and table
  number where relevant.
- **Menu Items tab (`/admin/menu`):** add, edit, and delete menu
  items — name, category, description, image path, price, bestseller
  flag, active/inactive status, and optional size variants (for
  pizzas). Changes take effect immediately on the public Menu page,
  Product Detail page, and Bestsellers section (all read live from
  the `menu_items` table via `services/menuService.js`).
- **Tables tab (`/admin/tables`):** add or remove dine-in table
  numbers. At checkout, choosing "Dine In" requires a table number
  from this list — entering a number that hasn't been added (e.g.
  typing 12 when only tables 1–11 exist) shows an inline "Invalid
  table number" error and blocks order submission.
- **Messages tab (`/admin/messages`):** lists every contact form
  submission.
- Coupons live in the `coupons` table — edit them in Table Editor.
  Category management isn't in the admin UI yet; edit `menu_categories`
  in Table Editor directly.

## Order types (Delivery / Takeaway / Dine In)

Checkout now asks for an order type:
- **Delivery** — asks for a delivery address (as before).
- **Takeaway** — no address required.
- **Dine In** — asks for a table number, validated in real time
  against the tables the admin has configured in `/admin/tables`.
  An invalid or non-existent table number blocks checkout with a
  clear error message.


## What's implemented

- Full page set: Home, Menu (search/filter/sort), Product Detail
  (size + add-ons + quantity), About, Contact, Checkout, Order
  Confirmation, Order Tracking, 404
- Cart (add/update/remove, persisted), coupon codes, Cash on Delivery
  checkout, order number generation, status tracker
- SEO: per-page meta tags, Open Graph, Twitter Cards, canonical URLs,
  LocalBusiness schema, sitemap.xml, robots.txt
- Mobile-first: sticky navbar, mobile drawer, sticky mobile order bar,
  floating WhatsApp button, back-to-top, touch-swipe gallery lightbox
- Accessible: focus-visible states, alt text throughout, reduced-motion support
