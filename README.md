# Work-Life Body System — Client Delivery App

Mobile-first PWA for MB Fitness. Client hub + coach dashboard. Replaces the spreadsheet + WhatsApp + Loom flow (check-in replies stay on WhatsApp for v1 by design).

## Stack
- React + Vite, PWA-enabled (add to home screen, no app store)
- Supabase — database, magic-link auth, photo storage, row-level security
- Vercel (or any static host) for deployment

## Setup — in order

### 1. Supabase (10 min)
1. Create a project at supabase.com (free tier)
2. **SQL Editor** → paste and run `supabase/schema.sql`
3. **Storage** → New bucket → name it `checkin-photos` → keep it **private**
4. **Authentication → URL Configuration** → set Site URL to your deployed URL (and `http://localhost:5173` for local dev)
5. **Authentication → Email Templates** → optional: reword the magic link email to match brand voice
6. Copy Project URL + anon key from **Settings → API**

### 2. Local run
```bash
cp .env.example .env    # paste your Supabase URL + anon key
npm install
npm run dev
```

### 3. Make Mo the coach
1. Sign in once with your own email (magic link)
2. SQL Editor:
```sql
update profiles set role = 'coach', name = 'Mo'
where id = (select id from auth.users where email = 'YOUR_EMAIL');
```
3. Refresh — you now land on the coach dashboard.

### 4. Onboard a client (Remy / Quadri)
1. Send them the app link, they sign in with their email — profile auto-creates
2. They appear on your dashboard → open them → set start date → build their programme
3. Meal plans: v1 has no meal-plan editor UI — insert via SQL Editor:
```sql
insert into meal_plans (client_id, calories, protein, carbs, fat, meals, shopping_list)
values (
  'CLIENT_UUID',
  2400, 180, 250, 70,
  '[{"name":"Meal 1","items":"Oats, whey, banana"},{"name":"Meal 2","items":"Chicken, rice, veg"}]',
  '["Chicken breast 1kg","Basmati rice","Oats","Whey"]'
);
```
(Meal plan editor UI is the obvious v1.1 candidate if this gets annoying.)

### 5. Deploy
```bash
npm run build
```
Push to GitHub → import to Vercel → add the two env vars → deploy. Update Supabase Site URL to the Vercel domain.

### 6. PWA icons
Drop `icon-192.png` and `icon-512.png` into `/public` (MB logo on indigo or white). Without them install-to-home-screen still works, just with a default icon.

## What's deliberately not here (v1)
- In-app messaging — WhatsApp
- Measurements beyond weight — weight only per Mo's call
- Meal plan editor UI — SQL insert for now
- Payment — Stripe stays separate

## Structure
```
supabase/schema.sql      tables, RLS policies, storage policies, coach setup
src/App.jsx              auth gate + role routing
src/pages/Login.jsx      magic link sign-in
src/pages/client/        Home, Program, Tracker, MealPlan, CheckIn, Resources
src/pages/coach/         Dashboard, ClientDetail, ProgramEditor
src/styles.css           brand tokens (WLBS guide)
```
