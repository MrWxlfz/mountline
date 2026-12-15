-- Sam request and acknowledgment reservations. Only hashed keys reach this table.
-- Idempotent: safe to run more than once. Not applied from this branch.
create table if not exists public.sam_rate_limits (
  key_hash text not null check (key_hash ~ '^[a-f0-9]{64}$'),
  created_at timestamptz not null default now()
);

create index if not exists sam_rate_limits_key_time on public.sam_rate_limits (key_hash, created_at);
alter table public.sam_rate_limits enable row level security;
revoke all on public.sam_rate_limits from public, anon, authenticated;
grant select, insert, delete on public.sam_rate_limits to service_role;

-- Serialize only competing reservations for the same key across server instances.
create or replace function public.reserve_sam_request(p_key_hash text, p_limit integer)
returns boolean
language plpgsql
security invoker
set search_path = pg_catalog
as $$
begin
  if p_limit is null or p_limit not in (1, 3, 10) then
    return false;
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_key_hash, 0));
  delete from public.sam_rate_limits where created_at <= now() - interval '1 hour';

  if (select count(*) from public.sam_rate_limits where key_hash = p_key_hash) >= p_limit then
    return false;
  end if;
  insert into public.sam_rate_limits (key_hash) values (p_key_hash);
  return true;
end;
$$;

revoke execute on function public.reserve_sam_request(text, integer) from public, anon, authenticated;
grant execute on function public.reserve_sam_request(text, integer) to service_role;
