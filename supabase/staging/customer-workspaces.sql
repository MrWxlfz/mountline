-- Isolated staging only. This file is deliberately outside the deployment migrations.
begin;
create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) between 2 and 64),
  business_name text not null check (length(trim(business_name)) between 2 and 120),
  timezone text not null check (length(timezone) between 3 and 80),
  brand_color text check (brand_color ~ '^#[0-9a-fA-F]{6}$'),
  lifecycle text not null default 'draft' check (lifecycle in ('draft','trial','production','suspended','archived')),
  version integer not null default 1 check (version > 0),
  trial_start timestamptz, trial_end timestamptz, allowance_seconds integer,
  activated_at timestamptz, archived_at timestamptz, created_at timestamptz not null default now(),
  check (lifecycle <> 'trial' or (trial_start is not null and trial_end is not null and trial_end > trial_start and coalesce(allowance_seconds,0)>0)),
  check (lifecycle <> 'production' or activated_at is not null),
  check ((lifecycle = 'archived') = (archived_at is not null))
);
create table public.workspace_settings (
  workspace_id uuid references public.workspaces on delete restrict,
  revision integer check (revision>0), editable jsonb not null check (jsonb_typeof(editable)='object'),
  notifications jsonb not null default '{}', saved_by text not null, saved_at timestamptz not null default now(),
  primary key (workspace_id,revision)
);
create table public.workspace_lines (
  id uuid primary key default gen_random_uuid(), workspace_id uuid not null references public.workspaces,
  phone text unique not null check (phone ~ '^\+[1-9][0-9]{7,14}$' and phone not in ('+18174820677','+18176326909')),
  agent_id text unique not null check (agent_id ~ '^agent_[a-zA-Z0-9_-]+$' and agent_id <> 'agent_7ebef79f8d802353cf5fbe5395'),
  fallback text not null check (length(trim(fallback))>0),
  advanced jsonb not null default '{}', verified_revision integer, verified_at timestamptz,
  deployment text not null default 'unassigned' check (deployment in ('unassigned','pending','failed','verified','disabled')),
  unique (workspace_id,id), foreign key (workspace_id,verified_revision) references public.workspace_settings,
  check (deployment <> 'verified' or (verified_revision is not null and verified_at is not null))
);
create table public.workspace_access (
  id uuid primary key default gen_random_uuid(), workspace_id uuid not null references public.workspaces,
  audience text not null check (audience in ('trial','production')),
  token_digest text unique not null check (token_digest ~ '^[a-f0-9]{64}$'),
  passcode_hash text not null check (length(passcode_hash)>=64),
  created_at timestamptz not null default now(), expires_at timestamptz not null, first_used_at timestamptz, revoked_at timestamptz,
  check (expires_at > created_at)
);
create unique index one_workspace_grant on public.workspace_access(workspace_id) where revoked_at is null;
create table public.workspace_failures (
  workspace_id uuid references public.workspaces, requester_digest text check (requester_digest ~ '^[a-f0-9]{64}$'),
  attempts integer not null check (attempts>=0), window_start timestamptz not null,
  primary key (workspace_id,requester_digest)
);
create table public.workspace_calls (
  id uuid primary key default gen_random_uuid(), workspace_id uuid not null, line_id uuid not null,
  vendor_call_id text unique not null, audience text not null check (audience in ('trial','production')),
  started_at timestamptz not null, ended_at timestamptz, duration_ms integer check (duration_ms >= 0),
  caller_last4 text check (caller_last4 ~ '^[0-9]{4}$'), outcome text, summary text,
  transcript jsonb not null default '[]' check (jsonb_typeof(transcript)='array'),
  callback_evidence jsonb, callback_state text not null default 'none' check (callback_state in ('none','pending','done')),
  check (callback_state='none' or callback_evidence is not null),
  check (ended_at is null or ended_at>=started_at),
  foreign key (workspace_id,line_id) references public.workspace_lines(workspace_id,id)
);
create index workspace_call_history on public.workspace_calls(workspace_id,audience,started_at desc,id desc);
create index workspace_line_calls on public.workspace_calls(workspace_id,line_id);
create index workspace_callbacks on public.workspace_calls(workspace_id,audience,started_at desc,id desc) where callback_state='pending';
create table public.workspace_support (
  id uuid primary key default gen_random_uuid(), workspace_id uuid not null references public.workspaces,
  audience text not null check (audience in ('trial','production')),
  message text not null check (length(message) between 1 and 4000), created_at timestamptz not null default now()
);
create index workspace_requests on public.workspace_support(workspace_id,audience,created_at desc,id desc);
create table public.workspace_events (
  id uuid primary key default gen_random_uuid(), workspace_id uuid not null references public.workspaces,
  actor text not null, action text not null, created_at timestamptz not null default now()
);
create index workspace_audit on public.workspace_events(workspace_id,created_at desc);
-- Dedicated bindings cannot be reused for another tenant. No demo table participates.
create function public.check_customer_route() returns trigger language plpgsql set search_path='' as $$
declare account public.workspaces;
begin
  if tg_table_name='workspace_lines' then
    if (old.workspace_id,old.id,old.phone,old.agent_id) is distinct from (new.workspace_id,new.id,new.phone,new.agent_id)
      then raise exception 'Dedicated line identity is immutable'; end if;
    return new;
  end if;
  select * into account from public.workspaces where id=new.workspace_id for share;
  if account.lifecycle is distinct from new.audience then raise exception 'Inactive or mismatched workspace'; end if;
  if account.lifecycle='trial' and not (account.trial_start<=now() and account.trial_end>now()) then raise exception 'Trial expired or not started'; end if;
  if tg_table_name='workspace_calls' then
    perform 1 from public.workspace_lines where workspace_id=new.workspace_id and id=new.line_id and deployment='verified' for share;
    if not found then raise exception 'Dedicated line not verified'; end if;
  end if;
  return new;
end $$;
create trigger stable_line before update on public.workspace_lines for each row execute function public.check_customer_route();
create trigger verify_ingest before insert on public.workspace_calls for each row execute function public.check_customer_route();
create trigger verify_grant before insert on public.workspace_access for each row execute function public.check_customer_route();
create trigger verify_support before insert on public.workspace_support for each row execute function public.check_customer_route();
-- A cursor from another workspace or lifecycle is never a position in this feed.
create function public.workspace_call_page(p_workspace uuid,p_audience text,p_before uuid default null,p_size integer default 25)
returns setof public.workspace_calls language sql stable security invoker set search_path='' as $$
  select c.* from public.workspace_calls c
  where c.workspace_id=p_workspace and c.audience=p_audience and
    (p_before is null or (c.started_at,c.id) < (select a.started_at,a.id from public.workspace_calls a
      where a.workspace_id=p_workspace and a.audience=p_audience and a.id=p_before))
  order by c.started_at desc,c.id desc limit least(greatest(coalesce(p_size,25),1),51)
$$;
-- Manual provisioning is draft only. No live line, access grant or trial can be activated here.
create function public.save_workspace_draft(p_actor text,p_name text,p_slug text,p_timezone text,p_id uuid default null,
  p_version integer default null,p_archive boolean default false)
returns public.workspaces language plpgsql security invoker set search_path='' as $$
declare saved public.workspaces;
begin
  if not exists (select 1 from pg_catalog.pg_timezone_names where name=p_timezone) then raise exception 'Invalid time zone'; end if;
  if p_id is null and not p_archive then
    insert into public.workspaces(business_name,slug,timezone) values(trim(p_name),p_slug,p_timezone) returning * into saved;
  else
    update public.workspaces set business_name=trim(p_name),slug=p_slug,timezone=p_timezone,
      lifecycle=case when p_archive then 'archived' else 'draft' end,
      archived_at=case when p_archive then now() else null end, version=version+1
      where id=p_id and lifecycle='draft' and version=p_version
      and not exists (select 1 from public.workspace_lines where workspace_id=p_id)
      returning * into saved;
    if not found then raise exception 'Draft changed or already connected'; end if;
  end if;
  if p_archive then update public.workspace_access set revoked_at=now() where workspace_id=saved.id and revoked_at is null; end if;
  insert into public.workspace_events(workspace_id,actor,action) values(saved.id,p_actor,
    case when p_archive then 'draft.archived' when p_id is null then 'draft.created' else 'draft.updated' end);
  return saved;
end $$;
-- Only public call state can be amended by the ingestion service. Stable identifiers and audience stay fixed.
create function public.lock_call_identity() returns trigger language plpgsql set search_path='' as $$
begin
  if (old.id,old.workspace_id,old.line_id,old.vendor_call_id,old.audience,old.started_at) is distinct from
     (new.id,new.workspace_id,new.line_id,new.vendor_call_id,new.audience,new.started_at) then raise exception 'Call identity is immutable'; end if;
  return new;
end $$;
create trigger immutable_call_identity before update on public.workspace_calls for each row execute function public.lock_call_identity();
do $$ declare rel text;
begin
  foreach rel in array array['workspaces','workspace_settings','workspace_lines','workspace_access','workspace_failures','workspace_calls','workspace_support','workspace_events'] loop
    execute format('alter table public.%I enable row level security',rel);
    execute format('revoke all on public.%I from public, anon, authenticated, service_role',rel);
    execute format('grant select, insert on public.%I to service_role',rel);
    if rel not in ('workspace_events','workspace_settings') then execute format('grant update on public.%I to service_role',rel); end if;
  end loop;
end $$;
revoke all on function public.check_customer_route(), public.lock_call_identity(), public.workspace_call_page(uuid,text,uuid,integer), public.save_workspace_draft(text,text,text,text,uuid,integer,boolean) from public,anon,authenticated;
grant execute on function public.workspace_call_page(uuid,text,uuid,integer), public.save_workspace_draft(text,text,text,text,uuid,integer,boolean) to service_role;
commit;
