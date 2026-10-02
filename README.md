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
   Roles: `editor` (can submit for review), `reviewer` and `admin` (can publish).
4. Create `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   ```
5. Restart `npm run dev` and sign in at `/admin`.

Until Supabase is connected, the public pages show empty states and the admin shows setup instructions.

## Content workflow

Draft → Submit for review → Publish. Only published records appear on the website. Forms save automatically a few seconds after typing stops, and keep a copy in the browser so work survives a refresh or a lost connection.

Site locations are drawn on the map in the admin (point, line or area), or imported as a GeoJSON file — e.g. an AutoCAD survey aligned in QGIS and exported with CRS EPSG:4326.

## Map data

| File | Source |
| --- | --- |
| `public/geo/cities.geojson`, `public/geo/pois.geojson` | OpenStreetMap via Overpass — `node scripts/fetch-osm-places.mjs` |
| `public/geo/lebanon-outline.geojson`, `lebanon-mask.geojson`, `caza-lines.geojson` | geoBoundaries ADM2 (`public/data/`) |

Base map tiles: OpenFreeMap (OpenStreetMap data, no API key or usage limits).
