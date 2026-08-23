# OHANA Club — Official Website

Production-ready Next.js + TypeScript + Tailwind + Framer Motion + Supabase website for OHANA Club.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS v4
- Framer Motion
- Supabase PostgreSQL, Auth and Storage
- React Hook Form + Zod
- Vercel deployment

## 1. Install

```bash
npm install
```

## 2. Supabase

Create a Supabase project, then run the SQL migration and seed files in order:

1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/seed.sql`

The migration creates tables, indexes, RLS policies, storage buckets and helper functions. Do not expose a service-role key to the browser.

## 3. Environment

Copy `.env.example` to `.env.local` and fill in the project URL and anon key.

## 4. Create the first admin

Create a user in Supabase Authentication. Then, from the SQL editor, insert that user's UUID into `public.admins`:

```sql
insert into public.admins (user_id, role) values ('AUTH_USER_UUID', 'admin');
```

Admins are authorized by database RLS, not by frontend checks alone.

## 5. Run

```bash
npm run dev
```

## 6. Deploy to Vercel

Import the repository into Vercel and add the same environment variables. Set `NEXT_PUBLIC_SITE_URL` to the final production URL.

## Storage

Buckets created by the migration:

- `board-images`
- `event-images`
- `gallery-images`
- `department-images`
- `achievement-images`
- `announcement-images`

Public read access is limited to public content through application-level filtering; uploads/updates/deletes are restricted by RLS policies to authenticated admins.

## Notes

The project intentionally contains no member points, rankings, attendance points, or gamification.

Replace `public/ohana-logo.svg` with the official OHANA logo asset if the final brand file is available.
