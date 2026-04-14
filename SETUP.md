# thinkOS — Setup Guide

## 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) → New project
2. Pick a name, set a database password, choose a region near you
3. Wait for project to initialize (~1 min)

## 2. Run the Database Schema

1. In your Supabase project → **SQL Editor** → New query
2. Paste the entire contents of `supabase/schema.sql`
3. Click **Run**

## 3. Create Storage Buckets

In your Supabase project → **Storage** → Create bucket:

| Bucket name | Public? |
|---|---|
| `pdfs` | Yes |
| `thumbnails` | Yes |

## 4. Create User Accounts

In your Supabase project → **Authentication** → **Users** → Invite user:
- Add your email (Rishi)
- Add your sister's email

Both receive magic link invites to set passwords.

## 5. Get API Keys

Supabase project → **Settings** → **API**:
- Copy **Project URL**
- Copy **anon public** key

## 6. Set Environment Variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## 7. Run Locally

```bash
# Use Node 22
export PATH="/opt/homebrew/Cellar/node@22/22.22.0/bin:$PATH"

npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 8. Deploy to Vercel

1. Push to GitHub
2. Go to [vercel.com](https://vercel.com) → Import project → Select your repo
3. In Environment Variables, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy

Both you and your sister use the deployed URL to log in.

---

## How Real-Time Sync Works

Changes made by either user are instantly visible to the other — no page refresh needed.
Supabase Realtime broadcasts row-level changes on the `ideas`, `scripts`, and `thumbnails` tables.
