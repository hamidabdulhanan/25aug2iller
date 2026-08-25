# Data layer

Every file in this folder mirrors a database table from the spec
(menu_categories, menu_items, toppings, coupons, reviews, team_members).

They currently return SAMPLE / STARTER content so the app is fully
functional end-to-end. Swap the exported arrays for real fetches
(Supabase, REST API, etc.) once a backend is connected — every
component reads through `src/services/*`, never directly from these
files, so swapping the source later is a one-file change per entity.

Anything noted "replace before launch" must be swapped for the
restaurant's actual data before going live (per the no-placeholder
rule in the brief) — that includes the brand name, menu prices,
photography, reviews, and team bios.
