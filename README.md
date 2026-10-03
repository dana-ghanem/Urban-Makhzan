# Urban Makhzan

Bilingual (English / Arabic) website and content admin for Urban Makhzan — a research and documentation platform for Lebanon's heritage.

- **Public site** — `/en`, `/ar`: home, map, heritage profiles, articles (bilingual reading spread), publications, projects, about.
- **Admin** — `/admin`: add and publish sites, articles, publications and projects.

Stack: Next.js · Supabase (Postgres + PostGIS, Auth, Storage) · MapLibre with OpenStreetMap data (OpenFreeMap tiles).

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Connect the database (Supabase)

1. Create a project at [supabase.com](https://supabase.com).
2. **SQL Editor** → run [`supabase/schema.sql`](supabase/schema.sql) (tables, PostGIS, security rules, `media` storage bucket).
3. **Authentication → Users** → add a user (tick *Auto confirm*), then in SQL Editor:
   ```sql
   insert into public.admins (id, name, email, role)
   select id, 'Name', email, 'admin' from auth.users where email = 'urbanmakhzan@gmail.com';
   ```
   Every user in `public.admins` can create, edit, publish and unpublish.
4. Create `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```
5. Restart `npm run dev`, then press **Ctrl+Alt+A** on the website (or open `/adchanges`) and sign in with the admin username.

Until Supabase is connected, the public pages show empty states and the admin shows setup instructions.

## Content workflow

Every record is **Save draft** or **Publish** (publishing asks for confirmation). Only published records appear on the website; published records can be edited and the changes go live with **Publish changes**.

Work is never lost: every change is written to the computer's disk (IndexedDB) instantly, and drafts upload to the database every few seconds when online. Photos and videos chosen while offline are kept on the computer and uploaded when the connection returns. In production, a service worker (`public/ac-sw.js`) lets the admin open without internet.

Photos and videos are optional and uploaded once — the same file is used on the English and Arabic pages. Videos up to 50 MB (Supabase free plan). If the database was created with an earlier schema, run these once (each is safe to re-run): [`upgrade-video.sql`](supabase/upgrade-video.sql), [`upgrade-username.sql`](supabase/upgrade-username.sql), [`upgrade-map-tags.sql`](supabase/upgrade-map-tags.sql), [`upgrade-analytics.sql`](supabase/upgrade-analytics.sql), [`upgrade-messages.sql`](supabase/upgrade-messages.sql).

Visitors write to the team with the “Write to us” window (on every page); messages arrive in the dashboard’s **Messages** inbox, with “Reply in Gmail”.

The dashboard shows visitor analytics (most visited pages, visits per day, when visitors come in Beirut time, and the best time to post). Visits are recorded anonymously in Supabase: page, language, phone or desktop, time and a random browser id; no cookies or personal data, and admins' own visits are not counted.

Every editor has **Preview** (the page exactly as visitors will see it, English or Arabic, desktop or phone width, updating live) and the dashboard has **View website as a visitor**. Articles are written in the admin and read on the website as two pages side by side (like Word): English page on the left, Arabic page on the right.

Articles, publications and projects can optionally be **tagged on the map**; tags appear on the public map and their pages get a “View on map” button.

Site locations are drawn on the map in the admin (point, line or area), or imported as a GeoJSON file — e.g. an AutoCAD survey aligned in QGIS and exported with CRS EPSG:4326.

## Map data

| File | Source |
| --- | --- |
| `public/geo/cities.geojson`, `public/geo/pois.geojson` | OpenStreetMap via Overpass — `node scripts/fetch-osm-places.mjs` |
| `public/geo/lebanon-outline.geojson`, `lebanon-mask.geojson`, `caza-lines.geojson` | geoBoundaries ADM2 (`public/data/`) |

Base map tiles: OpenFreeMap (OpenStreetMap data, no API key or usage limits).
