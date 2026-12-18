-- Only for a NEW, empty staging database. Never use on production or an existing app.
begin;
do $$ begin
 if exists(select from pg_catalog.pg_tables where schemaname='public') then
   raise exception 'Expected a new empty staging project';
 end if;
end $$;
-- Minimal dependencies for the legacy demo FK and exact-ID administrator lookup.
create table public.signal_prospects(id uuid primary key);
create table public.team_members(
 id uuid primary key default gen_random_uuid(),
 clerk_user_id text unique not null check(clerk_user_id ~ '^user_[A-Za-z0-9]+$'),
 role text not null check(role='admin'),status text not null check(status in ('active','inactive'))
);
alter table public.signal_prospects enable row level security;
alter table public.team_members enable row level security;
revoke all on public.signal_prospects,public.team_members from public,anon,authenticated,service_role;
grant select on public.team_members to service_role;
commit;
