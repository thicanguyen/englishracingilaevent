# English Buzzer Racing

**Tagline:** *Think Fast. Answer Right. Race to Win!*

A tabletop multiplayer educational racing game built with **React, TypeScript, Tailwind CSS, Vite PWA, IndexedDB, and Supabase**, optimized for an **iPad placed flat on a table in portrait orientation** for English language center events in Vietnam (ages 6–15).

---

## Key Features

- **Tabletop Portrait Mode (180° Symmetric Layout):**
  - **Top Zone (Rotated 180°):** Synchronized question panel, 4 answer buttons, and top players' buzzers.
  - **Center Zone:** Shared animated multi-lane racing track with live rankings and map visuals.
  - **Bottom Zone:** Synchronized question panel, 4 answer buttons, and bottom players' buzzers.
  - Supports **2, 3 (reversible seating), and 4 players** on a single iPad or touchscreen.
- **6 Themed Racing Maps:** Classic Racing, Christmas Racing, Halloween Racing, Jungle Adventure, Space Racing, and Ocean Racing—each with custom track art, vehicle accents, decorations, and synthesized Web Audio sound cues.
- **300+ Question Bank:** 100 Easy, 100 Medium, and 100 Hard questions cached locally for instant offline play and synced with Supabase.
- **Offline-First Persistence:** Completed match results, player scores, and answer response logs queue in **IndexedDB** when offline and automatically sync to Supabase using unique match UUIDs when connectivity returns.
- **Password-Protected Admin Dashboard:** Question CRUD + CSV Import/Export, Match History with response logs & CSV export, Daily & Event Leaderboards, Event Management, and Map Management.

---

## 1. Supabase Setup (Free Tier)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New Query**, paste the contents of `supabase/schema.sql`, and click **Run**.
   - This creates `events`, `questions`, `maps`, `matches`, `match_players`, `answer_logs`, `admin_config`, foreign keys, indexes, RLS policies, and password-protected Admin RPCs.
3. Copy your **Project URL** and **Anon Public Key** from **Project Settings → API**.
   - **Security Note:** Never expose `SUPABASE_SERVICE_ROLE_KEY` in the frontend or commit `.env` files to GitHub.
4. Open the app's **Admin** screen to set your **Admin Password** on first run (no email account required), then click **Sync 300 Built-in to Supabase** in **Question Management** to upload the starter bank.

---

## 2. Local Development

```bash
npm install
cp .env.example .env
# Edit .env with your VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm run dev
```

Open `http://localhost:3000` in your browser or iPad Safari.

---

## 3. GitHub + Cloudflare Pages Deployment (Free Tier)

1. Push this repository to your **GitHub** account (ensure `.env` is in `.gitignore` and never committed).
2. Log into [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages → Create → Pages → Connect to Git**.
3. Select your GitHub repository and configure the build settings:
   - **Production branch:** `main`
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Add **Environment Variables** in Cloudflare Pages (**Settings → Environment Variables**) for Production and Preview:
   - `VITE_SUPABASE_URL` = `https://your-project.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = `your-public-anon-key`
5. Click **Save and Deploy**. Every future push to `main` automatically triggers a Cloudflare Pages deployment.

---

## 4. iPad Safari & Offline Setup

1. Open your deployed Cloudflare Pages URL in **iPad Safari**.
2. Tap **Share → Add to Home Screen** (or tap **Add to iPad** in the top bar).
3. Launch the installed app in standalone mode for full-screen tabletop gameplay—works offline even without Wi-Fi at event venues.
