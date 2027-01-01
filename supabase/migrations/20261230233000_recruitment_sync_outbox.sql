create table public.recruitment_sync_outbox (
  source_application_id text primary key,
  applicant_payload jsonb,
  status text not null default 'pending'
    check (status in ('pending', 'failed', 'synced')),
  attempt_count integer not null default 0 check (attempt_count >= 0),
  claim_token uuid,
  lease_expires_at timestamptz,
  last_attempt_at timestamptz,
  last_error text,
  synced_at timestamptz,
  created_at timestamptz not null default now(),
  check ((claim_token is null) = (lease_expires_at is null))
);

alter table public.recruitment_sync_outbox enable row level security;
revoke all on public.recruitment_sync_outbox from public, anon, authenticated;
grant select, update on public.recruitment_sync_outbox to service_role;
create index recruitment_sync_outbox_retry_idx
  on public.recruitment_sync_outbox (created_at)
  where status in ('pending', 'failed');

create or replace function public.claim_recruitment_sync_batch(
  p_claim_token uuid,
  p_source_application_id text default null,
  p_limit integer default 10
)
returns table (
  source_application_id text,
  applicant_payload jsonb,
  attempt_count integer,
  claim_token uuid
)
language sql
security definer
set search_path = public
as $$
  with candidates as (
    select o.source_application_id
    from public.recruitment_sync_outbox as o
    where o.applicant_payload is not null
      and (
        p_source_application_id is null
        or o.source_application_id = p_source_application_id
      )
      and o.status in ('pending', 'failed')
      and (
        o.claim_token is null
        or o.lease_expires_at <= clock_timestamp()
      )
    order by o.attempt_count, o.last_attempt_at asc nulls first, o.created_at
    for update skip locked
    limit least(greatest(coalesce(p_limit, 1), 1), 10)
  )
  update public.recruitment_sync_outbox as o
  set claim_token = p_claim_token,
      lease_expires_at = clock_timestamp() + interval '5 minutes',
      attempt_count = o.attempt_count + 1,
      last_attempt_at = clock_timestamp()
  from candidates as c
  where o.source_application_id = c.source_application_id
  returning
    o.source_application_id,
    o.applicant_payload,
    o.attempt_count,
    o.claim_token;
$$;

revoke all on function public.claim_recruitment_sync_batch(uuid, text, integer) from public, anon, authenticated;
grant execute on function public.claim_recruitment_sync_batch(uuid, text, integer) to service_role;

create or replace function public.queue_recruitment_application_sync()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.recruitment_sync_outbox (
    source_application_id,
    applicant_payload
  )
  values (
    new.id::text,
    jsonb_build_object(
      'application_id', new.id::text,
      'full_name', new.full_name,
      'email', new.email,
      'phone', new.phone,
      'university_id', new.university_id,
      'faculty', new.faculty,
      'level', new.level,
      'preferred_department', new.preferred_department,
      'second_choice_department', new.second_choice_department,
      'previous_experience', new.previous_experience,
      'why_join', new.why_join,
      'source_created_at', new.created_at::text
    )
  )
  on conflict (source_application_id) do nothing;

  return new;
end;
$$;

revoke all on function public.queue_recruitment_application_sync() from public, anon, authenticated;

create trigger recruitment_application_sync_outbox
after insert on public.recruitment_applications
for each row execute function public.queue_recruitment_application_sync();

create or replace function public.prevent_unsynced_recruitment_application_delete()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (
    select 1
    from public.recruitment_sync_outbox
    where source_application_id = old.id::text
      and status in ('pending', 'failed')
  ) then
    raise exception using
      errcode = 'P0001',
      message = 'recruitment_sync_pending';
  end if;

  return old;
end;
$$;

revoke all on function public.prevent_unsynced_recruitment_application_delete() from public, anon, authenticated;

create trigger recruitment_application_sync_delete_guard
before delete on public.recruitment_applications
for each row execute function public.prevent_unsynced_recruitment_application_delete();
