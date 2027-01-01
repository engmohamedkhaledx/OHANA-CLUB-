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

## Recruitment tracker synchronization

The public website remains the source of truth for new application submissions. This integration does not sync Board decisions back to the public site.

Dispatchers atomically claim up to 10 outbox rows using `FOR UPDATE SKIP LOCKED`, a unique claim token, and a five-minute lease. Attempt counts increment in the claim transaction. An abandoned claim becomes retryable after lease expiry; final status updates require the matching token.

```text
Public form -> Project A recruitment_applications
                   │ insert trigger (same transaction)
                   ▼
             Project A sync outbox -> server-side signed request
                                         ▼
                           Tracker API -> Project B applicants
```

### Field mapping

| Project A `recruitment_applications` | Project B `applicants` |
| --- | --- |
| `id` | `application_id` (text, unique idempotency key) |
| `full_name` | `full_name` |
| `email` | `email` |
| `phone` | `phone` |
| `university_id` | `university_id` |
| `faculty` | `faculty` |
| `level` | `level` |
| `preferred_department` | `preferred_department` |
| `second_choice_department` | `second_choice_department` |
| `previous_experience` | `previous_experience` |
| `why_join` | `why_join` |
| `created_at` | `source_created_at` |

These source and target columns were verified against the deployed projects using schema-only requests. The public website repository has no checked-in schema migrations; its live RLS policies were not available for review. The new migration does not alter application-table RLS.

### Deployment

1. In Project A, confirm the `public.recruitment_applications` table is present, then apply `supabase/migrations/20261230233000_recruitment_sync_outbox.sql`. This creates an RLS-enabled outbox with no `anon`/`authenticated` access and an `AFTER INSERT` trigger. It queues new applications only.
2. Deploy the tracker receiver first. In the Tracker Vercel project, set:
   - `OHANA_SOURCE_SYNC_SECRET`: a random secret at least 32 characters long. Generate one with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` and use the exact same value in both projects.
   - Keep `SUPABASE_SERVICE_ROLE_KEY` server-only; it is already used by tracker server routes.
3. In the public website Vercel project, set:
   - `SUPABASE_SERVICE_ROLE_KEY`: Project A service-role key, server-only (also used by the existing admin delete route).
   - `OHANA_TRACKER_SYNC_URL=https://ohana-tracker.vercel.app/api/integrations/ohana-applicants`
   - `OHANA_TRACKER_SYNC_SECRET`: exactly the same random secret as `OHANA_SOURCE_SYNC_SECRET`.
   - Keep `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` as the existing Project A browser configuration.
4. Redeploy both projects after setting variables. Submit a controlled test application in staging and verify the source row, tracker row, and `application_id` mapping.
5. In the public website's Admin → Applications page, inspect pending/failed counts and IDs and use **Retry queued syncs** after resolving any receiver/network issue. Each click retries up to 10 records.

The migration also prevents deleting a Project A application while its outbox item is pending or failed. Retry it first; after the item is acknowledged as synced, the existing source delete workflow is available. Deleting a synced source record does not delete the Tracker copy.

### Verification checklist

- Successful new submission creates one tracker applicant with all mapped fields.
- Re-sending the same source application ID does not create a duplicate or overwrite tracker statuses/decisions.
- A wrong receiver secret or unavailable Tracker leaves the original Project A application intact and the outbox retryable.
- Correct the configuration/connectivity issue, use the admin retry action, and confirm the queued row is marked synced.
- Verify existing public admin roles still see only their existing permitted UI and verify Tracker roles with the existing RLS policies. The integration migration changes no role or applicant policy.
- Run the repository type-check and lint commands; deployment/live end-to-end testing still requires both projects' Vercel variables and the Project A migration.

### Rollback

1. Disable/rollback the public website dispatch route and form change, and rollback the tracker receiver deployment. This stops new transfer attempts without touching applicant rows.
2. Keep the Project A outbox table while any pending/failed rows need retry or investigation.
3. Only after preserving any needed failure records and confirming the queue is drained, an authorized database operator may remove the new triggers, trigger functions, and outbox table. Do not drop or modify either applicants table, and do not delete any applicant records as part of rollback.

This uses existing Supabase and Vercel services with no paid automation provider. It remains subject to Supabase Free database/egress/project limits and Vercel Hobby function usage limits; Supabase Free projects can pause after a week of inactivity. See [Supabase pricing](https://supabase.com/pricing) and [Vercel Hobby limits](https://vercel.com/docs/plans/hobby).

Failed outbox entries retain their mapped applicant payload until acknowledged by Project B; successful entries clear that payload but retain their sync status and timestamps for troubleshooting.
