-- Demo portal v2. Additive. Does not edit earlier migrations.
-- Owner passcodes are stored only as hashes. DEMO_OWNER_SESSION_SECRET signs the session cookie.
-- Do not put caller phone numbers, prices, or secrets in these columns.

alter table public.demo_profiles
  add column if not exists owner_first_name text not null default '',
  add column if not exists trade text not null default '',
  add column if not exists collects jsonb not null default '["name","callback","need","urgency"]'::jsonb,
  add column if not exists collect_custom text not null default '',
  add column if not exists notes text not null default '',
  add column if not exists slug text,
  add column if not exists paused boolean not null default false;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'demo_profiles_notes_len') then
    alter table public.demo_profiles
      add constraint demo_profiles_notes_len check (char_length(notes) <= 600);
  end if;
end $$;

create unique index if not exists demo_profiles_slug_key
  on public.demo_profiles (lower(slug))
  where slug is not null;

create table if not exists public.demo_owner_access (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.demo_profiles (id) on delete cascade,
  code_hash text not null,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  created_by text not null
);

alter table public.demo_owner_access
  add column if not exists first_seen_at timestamptz;

create index if not exists demo_owner_access_profile_idx
  on public.demo_owner_access (profile_id, created_at desc);

create table if not exists public.demo_support_messages (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.demo_profiles (id) on delete cascade,
  slug text not null,
  message text not null,
  created_at timestamptz not null default now()
);

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'demo_support_messages_len') then
    alter table public.demo_support_messages
      add constraint demo_support_messages_len check (char_length(message) between 1 and 1000);
  end if;
end $$;

create index if not exists demo_support_messages_profile_idx
  on public.demo_support_messages (profile_id, created_at desc);

create table if not exists public.demo_owner_attempts (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists demo_owner_attempts_lookup_idx
  on public.demo_owner_attempts (slug, ip_hash, created_at desc);

alter table public.demo_owner_access enable row level security;
alter table public.demo_owner_attempts enable row level security;
alter table public.demo_support_messages enable row level security;

revoke all on public.demo_owner_access from public, anon, authenticated;
revoke all on public.demo_owner_attempts from public, anon, authenticated;
revoke all on public.demo_support_messages from public, anon, authenticated;

grant select, insert, update, delete on public.demo_owner_access to service_role;
grant select, insert, delete on public.demo_owner_attempts to service_role;
grant select, insert, delete on public.demo_support_messages to service_role;
