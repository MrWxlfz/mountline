-- Demo portal. Additive and idempotent. Not applied from this branch.
-- Service role only. No outbound calling, consent, or do-not-call tables.

create table if not exists public.demo_profiles (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by text not null,
  status text not null default 'draft' check (status in ('draft', 'ready', 'archived')),
  business_name text not null,
  spoken_name text,
  industry text not null,
  city text not null default '',
  website_url text,
  timezone text not null default 'America/Chicago',
  hours jsonb not null default '[]'::jsonb,
  services jsonb not null default '[]'::jsonb,
  service_area jsonb not null default '[]'::jsonb,
  greeting_tail text not null default '',
  pricing_policy text not null default '',
  voice_id text not null,
  personality text not null,
  faqs jsonb not null default '[]'::jsonb,
  sample_callers jsonb not null default '[]'::jsonb,
  brand_color text not null default '#1F4B99',
  avg_job_value_cents integer not null default 0 check (avg_job_value_cents >= 0),
  missed_calls_per_week integer not null default 0 check (missed_calls_per_week >= 0),
  close_rate_pct integer not null default 0 check (close_rate_pct between 0 and 100),
  signal_prospect_id uuid references public.signal_prospects (id) on delete set null,
  retell_agent_id text,
  config_version integer not null default 1,
  last_used_at timestamptz
);

create table if not exists public.demo_sessions (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.demo_profiles (id) on delete cascade,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  dial_in_active boolean not null default false,
  dial_in_expires_at timestamptz,
  created_by text not null
);

create table if not exists public.demo_calls (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references public.demo_sessions (id) on delete cascade,
  profile_id uuid references public.demo_profiles (id) on delete cascade,
  mode text not null check (mode in ('web', 'inbound')),
  retell_call_id text,
  status text not null default 'starting',
  caller_last4 text,
  started_at timestamptz,
  ended_at timestamptz,
  duration_ms integer,
  cost_cents integer,
  summary text,
  transcript jsonb not null default '[]'::jsonb,
  extracted jsonb not null default '[]'::jsonb,
  disconnection_reason text,
  created_at timestamptz not null default now()
);

create table if not exists public.demo_audit_log (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  actor text not null,
  action text not null,
  profile_id uuid,
  detail jsonb
);

create index if not exists demo_profiles_updated_idx on public.demo_profiles (updated_at desc);
create index if not exists demo_sessions_profile_idx on public.demo_sessions (profile_id, started_at desc);
create index if not exists demo_calls_session_idx on public.demo_calls (session_id, created_at desc);
create unique index if not exists demo_calls_retell_call_idx on public.demo_calls (retell_call_id) where retell_call_id is not null;

alter table public.demo_profiles enable row level security;
alter table public.demo_sessions enable row level security;
alter table public.demo_calls enable row level security;
alter table public.demo_audit_log enable row level security;

revoke all on public.demo_profiles from public, anon, authenticated;
revoke all on public.demo_sessions from public, anon, authenticated;
revoke all on public.demo_calls from public, anon, authenticated;
revoke all on public.demo_audit_log from public, anon, authenticated;

grant select, insert, update, delete on public.demo_profiles to service_role;
grant select, insert, update, delete on public.demo_sessions to service_role;
grant select, insert, update, delete on public.demo_calls to service_role;
grant select, insert on public.demo_audit_log to service_role;

-- Luke sets his own admin row after checking it. This statement is not applied.
-- update public.team_members
-- set role = 'admin'
-- where clerk_user_id = '<luke clerk id>'
--   and status = 'active';
