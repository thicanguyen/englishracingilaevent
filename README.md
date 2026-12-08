# ILA English Buzzer Racing

**Tagline:** *Think Fast. Answer Right. Race to Win!*

A tabletop multiplayer educational racing game built with **React, TypeScript, Tailwind CSS, Vite PWA, IndexedDB, Cloudflare Workers/Pages Functions, and Cloudflare D1**, optimized for an **iPad placed flat on a table in portrait orientation** for ILA English language center events (ages 6–15).

---

## Key Features

- **Tabletop Portrait Mode (180° Symmetric Layout):**
  - Supports **2, 3 (reversible seating), and 4 players** on a single iPad or touchscreen.
- **6 Animated Racing Worlds:** Classic Racing, Christmas Racing, Halloween Racing, Jungle Adventure, Space Racing, and Ocean Racing—each with custom animated scenery, vehicles, and synthesized Web Audio music/SFX.
- **300+ Question Bank:** 100 Easy, 100 Medium, and 100 Hard questions seeded into Cloudflare D1 and cached locally in IndexedDB for instant offline play.
- **Offline-First Match Persistence:** Completed match results, all player scores, rankings, and answer response logs queue safely in **IndexedDB** (`pending_matches`) and sync atomically to **Cloudflare D1** using unique match UUIDs (`ON CONFLICT(id)` deduplication).
- **Secure Admin Console:** Password-protected via server-side PBKDF2-SHA256 / `ADMIN_PASSWORD` secret + HMAC-SHA256 Bearer tokens (`Authorization: Bearer`). Supports Question CRUD + CSV Import/Export, Match History + Answer Logs + CSV export, Daily & Event Leaderboards, Event Management, and Map Management.

---

## 1. Local Development (Built-in Local SQLite D1 Emulator)

`npm run dev` starts Express + Vite on port `3000` with an automatic local SQLite D1 adapter (`.data/local-d1.sqlite`) that applies all SQL files in `/migrations` automatically:

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:3000` in your browser or iPad Safari.

---

## 2. Cloudflare D1 Database Setup & Binding (Free Tier)

The Cloudflare D1 free tier includes **5M row reads/day**, **100K row writes/day**, and **5 GB storage**—more than enough for school and center events.

### Step A — Create the D1 Database

1. Open [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Storage & Databases → D1 SQL Database → Create**.
   - Or via Wrangler CLI:
     ```bash
     npx wrangler d1 create ila-buzzer-racing-db
     ```
2. Copy the generated **Database ID** (`uuid`).
3. Open `wrangler.jsonc` and replace `YOUR_D1_DATABASE_ID` with your actual D1 Database ID:
   ```jsonc
   "d1_databases": [
     {
       "binding": "DB",
       "database_name": "ila-buzzer-racing-db",
       "database_id": "YOUR_D1_DATABASE_ID",
       "migrations_dir": "migrations"
     }
   ]
   ```

### Step B — Run the SQL Migrations (Schema + Maps/Events + 300 Questions)

Run all 3 migration files against your **remote** D1 database (via Wrangler CLI, or paste each file into **Cloudflare Dashboard → D1 → Console**):

```bash
npx wrangler d1 execute ila-buzzer-racing-db --remote --file=./migrations/0001_initial_schema.sql
npx wrangler d1 execute ila-buzzer-racing-db --remote --file=./migrations/0002_seed_maps_events.sql
npx wrangler d1 execute ila-buzzer-racing-db --remote --file=./migrations/0003_seed_questions.sql
```

Verify the seed worked:

```bash
npx wrangler d1 execute ila-buzzer-racing-db --remote --command="SELECT COUNT(*) AS questions FROM questions;"
```

### Step C — Bind D1 in Cloudflare Dashboard (Required for Pages / Workers)

1. Go to **Workers & Pages → `english-buzzer-racing` → Settings → Bindings** (or **Functions → D1 database bindings** on Pages).
2. Click **Add → D1 database**:
   - **Variable name:** `DB`
   - **D1 database:** `ila-buzzer-racing-db`
3. *(Optional Security Secret)* Under **Settings → Variables and Secrets**, add a **Secret**:
   - `ADMIN_PASSWORD` = your chosen admin password *(if omitted, the first user to open the Admin screen sets and stores a PBKDF2-hashed password in D1 `admin_config`)*.
   - `ADMIN_SESSION_SECRET` = a random 32+ character string *(optional; auto-generated and persisted in D1 if omitted)*.
4. Remove any old `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` build variables if no longer needed.

### Step D — Deploy

- **Workers & Pages Git Build (`npx wrangler deploy`):** Already configured via `wrangler.jsonc` (`main: "worker/index.ts"`, `assets.directory: "./dist"`, `run_worker_first: ["/api/*"]`). Push to `main` on GitHub or run:
  ```bash
  npm run build && npx wrangler deploy
  ```
- **Cloudflare Pages Functions:** `/functions/api/[[route]].ts` automatically handles `/api/*` when deploying `dist` via Cloudflare Pages.

---

## 3. iPad Safari & Offline Setup

1. Open your deployed Cloudflare URL in **iPad Safari**.
2. Tap **Share → Add to Home Screen**.
3. Pending offline matches saved in IndexedDB before the migration remain intact and will sync to Cloudflare D1 automatically on app open, reconnect, or via **Admin → Match History → Sync Now**.
