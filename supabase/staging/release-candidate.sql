-- Apply after customer-workspaces.sql in isolated staging. No automatic release.
begin;
create unique index one_dedicated_line on public.workspace_lines(workspace_id);
create unique index dedicated_engine on public.workspace_lines((advanced->>'engine'));
alter table public.workspaces add column paused boolean not null default false,
  add column notify_email text, add column alerts boolean not null default false;
alter table public.workspace_calls add column analyzed boolean not null default false;
create table public.workspace_admissions(
  vendor_id text primary key, workspace_id uuid not null references public.workspaces,
  audience text not null check(audience in ('trial','production')), line_id uuid not null,
  revision int not null, admitted_at timestamptz default now() not null,
  reserved int not null check(reserved>0), used int check(used>=0),
  foreign key(workspace_id,line_id) references public.workspace_lines(workspace_id,id),
  foreign key(workspace_id,revision) references public.workspace_settings
);
create index admissions_usage on public.workspace_admissions(workspace_id,audience);
create table public.workspace_alerts(
  call_id uuid primary key references public.workspace_calls,
  grant_id uuid not null references public.workspace_access,
  state text not null default 'queued' check(state in ('queued','sending','accepted','failed','unknown')),
  updated_at timestamptz default now() not null
);
alter table public.workspace_admissions enable row level security;
alter table public.workspace_alerts enable row level security;
revoke all on public.workspace_admissions,public.workspace_alerts from public,anon,authenticated,service_role;
grant select,insert,update on public.workspace_admissions,public.workspace_alerts to service_role;

-- A terminal event can arrive after suspension. Only a prior admission can finalize.
create or replace function public.check_customer_route() returns trigger language plpgsql set search_path=public,pg_temp as $$
declare account public.workspaces;
begin
 if tg_table_name='workspace_lines' then
   if (old.workspace_id,old.id,old.agent_id,old.phone,old.advanced->>'engine') is distinct from
      (new.workspace_id,new.id,new.agent_id,new.phone,new.advanced->>'engine') then raise exception 'Dedicated line identity is immutable'; end if;
   return new;
 end if;
 select * into account from public.workspaces where id=new.workspace_id for share;
 if tg_table_name='workspace_calls' then
   perform 1 from public.workspace_admissions where vendor_id=new.vendor_call_id and workspace_id=new.workspace_id
     and line_id=new.line_id and audience=new.audience;
   if not found then raise exception 'No matching admission'; end if;
   return new;
 end if;
 if account.lifecycle is distinct from new.audience then raise exception 'Inactive or mismatched workspace'; end if;
 if account.lifecycle='trial' and not (account.trial_start<=now() and account.trial_end>now()) then raise exception 'Trial expired or not started'; end if;
 return new;
end $$;

create function public.customer_command(wid uuid, expected int, actor text, op text, args jsonb)
returns jsonb language plpgsql security invoker set search_path=public,pg_temp as $$
declare w public.workspaces; l public.workspace_lines; rev int; owner_id uuid; expiry timestamptz;
begin
 select * into w from workspaces where id=wid for update;
 if not found or w.version is distinct from expected or w.lifecycle='archived' or nullif(actor,'') is null then raise exception 'Stale workspace'; end if;
 select * into l from workspace_lines where workspace_id=wid;
 select coalesce(max(revision),0) into rev from workspace_settings where workspace_id=wid;
 case op
 when 'save' then
   insert into workspace_settings(workspace_id,revision,editable,saved_by) values(wid,rev+1,args->'settings',actor);
   update workspaces set alerts=alerts and notify_email is not distinct from (args->>'email'),notify_email=nullif(args->>'email','') where id=wid;
 when 'verify' then
   if rev=0 or rev is distinct from (args->>'revision')::int then raise exception 'Settings changed'; end if;
   if l.id is null then
     insert into workspace_lines(workspace_id,phone,agent_id,fallback,advanced,verified_revision,verified_at,deployment)
       values(wid,args->>'phone',args->>'agent','reject',args->'binding',rev,now(),'verified');
   else
     if (l.phone,l.agent_id,l.advanced->>'engine') is distinct from (args->>'phone',args->>'agent',args->'binding'->>'engine') then raise exception 'Line mismatch'; end if;
     update workspace_lines set verified_revision=rev,verified_at=now(),deployment='verified',advanced=args->'binding' where id=l.id;
   end if;
 when 'failure' then
   update workspace_lines set deployment='failed' where workspace_id=wid;
 when 'trial','production' then
   if w.lifecycle not in ('draft','suspended','trial') or l.deployment is distinct from 'verified' or l.verified_revision<>rev or l.verified_at<now()-interval '15 minutes' then raise exception 'Verify line first'; end if;
   if op='trial' and (w.activated_at is not null or w.lifecycle='trial' or w.trial_end<=now()) then raise exception 'Trial unavailable'; end if;
   if op='trial' and w.trial_start is null then
     if not coalesce((args->>'days')::int between 1 and 90 and (args->>'seconds')::int between 60 and 86400,false) then raise exception 'Invalid trial'; end if;
     update workspaces set trial_start=now(),trial_end=now()+make_interval(days=>(args->>'days')::int),allowance_seconds=(args->>'seconds')::int where id=wid;
   end if;
   update workspaces set lifecycle=op,paused=false,alerts=false,activated_at=case when op='production' then now() end where id=wid;
 when 'suspend' then
   if w.lifecycle not in ('trial','production') then raise exception 'Not active'; end if;
   update workspaces set lifecycle='suspended',alerts=false where id=wid;
 when 'archive' then
   if w.lifecycle not in ('draft','suspended') then raise exception 'Suspend before archive'; end if;
   update workspaces set lifecycle='archived',archived_at=now(),alerts=false where id=wid;
 when 'invite','revoke' then
   if op='invite' and w.lifecycle not in ('trial','production') then raise exception 'Inactive workspace'; end if;
 else raise exception 'Unknown operation';
 end case;
 if op in ('suspend','archive','trial','production','invite','revoke') then
   update workspace_access set revoked_at=now() where workspace_id=wid and revoked_at is null;
   update workspaces set alerts=false where id=wid;
 end if;
 if op='invite' then
   expiry:=least(now()+interval '7 days',case when w.lifecycle='trial' then w.trial_end end);
   insert into workspace_access(workspace_id,audience,token_digest,passcode_hash,expires_at)
     values(wid,w.lifecycle,args->>'digest',args->>'code',expiry) returning id into owner_id;
 end if;
 update workspaces set version=version+1 where id=wid;
 insert into workspace_events(workspace_id,actor,action) values(wid,actor,op);
 return jsonb_build_object('expires',expiry,'grant',owner_id);
end $$;

create function public.customer_owner(address text,op text,args jsonb)
returns jsonb language plpgsql security invoker set search_path=public,pg_temp as $$
declare w workspaces; g workspace_access; attempts_now int; recent jsonb; settings workspace_settings; l workspace_lines; remaining int;
begin
 select * into w from workspaces where slug=address for update;
 if not found or w.lifecycle not in ('production','trial') or (w.lifecycle='trial' and not(now()>=w.trial_start and now()<w.trial_end)) then return null; end if;
 select * into g from workspace_access where workspace_id=w.id and audience=w.lifecycle and revoked_at is null and expires_at>now();
 if not found then return null; end if;
 if op='exchange' then
   if args->>'digest' is distinct from g.token_digest then
     insert into workspace_failures values(w.id,args->>'requester',1,now())
     on conflict(workspace_id,requester_digest) do update set
       attempts=case when workspace_failures.window_start<now()-interval '15 minutes' then 1 else workspace_failures.attempts+1 end,
       window_start=case when workspace_failures.window_start<now()-interval '15 minutes' then now() else workspace_failures.window_start end
       returning attempts into attempts_now;
     if attempts_now>5 or args->>'code' is distinct from g.passcode_hash then return null; end if;
   end if;
   update workspace_access set first_used_at=coalesce(first_used_at,now()) where id=g.id;
   return jsonb_build_object('workspace',w.id,'grant',g.id,'expires',g.expires_at);
 end if;
 if g.id is distinct from (args->>'grant')::uuid or w.id is distinct from (args->>'workspace')::uuid then return null; end if;
 if op='callback' then
   update workspace_calls set callback_state=case when args->>'done'='true' then 'done' else 'pending' end
     where workspace_id=w.id and audience=g.audience and id=(args->>'id')::uuid and ended_at is not null
     and callback_state=case when args->>'done'='true' then 'pending' else 'done' end;
   if not found then return null; end if;
 elsif op='settings' then
   update workspaces set version=version+1 where id=w.id and version=(args->>'version')::int;
   if not found then return null; end if;
   insert into workspace_settings(workspace_id,revision,editable,saved_by)
   values(w.id,(select max(revision)+1 from workspace_settings where workspace_id=w.id),args->'settings',g.id::text);
 elsif op='pause' then update workspaces set paused=(args->>'value')::boolean,version=version+1 where id=w.id;
 elsif op='alerts' then update workspaces set alerts=(args->>'value')::boolean and notify_email is not null where id=w.id;
 elsif op='support' then insert into workspace_support(workspace_id,audience,message) values(w.id,g.audience,args->>'message');
 elsif op not in ('read','status') then raise exception 'Unknown operation';
 end if;
 if op not in ('read','status') then
   insert into workspace_events(workspace_id,actor,action) values(w.id,g.id::text,op);
   return '{"ok":true}'::jsonb;
 end if;
 select * into l from workspace_lines where workspace_id=w.id;
 select * into settings from workspace_settings where workspace_id=w.id and revision=l.verified_revision;
 if w.lifecycle='trial' then
   select w.allowance_seconds-coalesce(sum(coalesce(used,reserved)),0) into remaining from workspace_admissions where workspace_id=w.id and audience='trial';
 end if;
 if op='read' then
   select jsonb_agg(to_jsonb(c) - 'vendor_call_id' order by c.started_at desc,c.id desc) into recent from (
     select * from workspace_calls where workspace_id=w.id and audience=w.lifecycle and
       case args->>'filter' when 'done' then callback_state='done' when 'callback' then callback_state='pending' else true end
       and (args->>'before' is null or (started_at,id)<(select p.started_at,p.id from workspace_calls p where p.id=(args->>'before')::uuid and p.workspace_id=w.id and p.audience=w.lifecycle))
       order by started_at desc,id desc limit 26
   ) c;
 end if;
 return jsonb_build_object('name',w.business_name,'zone',w.timezone,'kind',w.lifecycle,'end',w.trial_end,'remaining',remaining,
 'version',w.version,'draft',(select editable from workspace_settings where workspace_id=w.id order by revision desc limit 1),
 'pending',(select max(revision)>l.verified_revision from workspace_settings where workspace_id=w.id),
 'waiting',(select count(*) from workspace_calls where workspace_id=w.id and audience=w.lifecycle and callback_state='pending'),
 'paused',w.paused,'verified',l.deployment='verified','alerts',w.alerts,'email',w.notify_email,'settings',settings.editable,'rows',recent,
 'latest',(select id::text||':'||analyzed::text||':'||w.version::text from workspace_calls where workspace_id=w.id and audience=w.lifecycle order by started_at desc,id desc limit 1));
end $$;

create function public.customer_event(op text,args jsonb) returns jsonb language plpgsql security invoker set search_path=public,pg_temp as $$
declare w workspaces; l workspace_lines; a workspace_admissions; c workspace_calls; s workspace_settings;
  budget int:=1800; vendor text:=args->>'vendor'; elapsed int:=(args->>'duration')::int; cid uuid;
begin
 select * into l from workspace_lines where phone=args->>'phone';
 if not found or (args->>'agent' is not null and l.agent_id<>args->>'agent') then return null; end if;
 select * into w from workspaces where id=l.workspace_id for update;
 select * into l from workspace_lines where workspace_id=w.id;
 select * into a from workspace_admissions where vendor_id=vendor;
 if a.vendor_id is not null and a.line_id<>l.id then return null; end if;
 if op='admit' then
   if (args->'binding' is distinct from l.advanced or args->>'slug' is distinct from w.slug) then return null; end if;
   if w.paused or w.lifecycle not in ('trial','production') or l.deployment<>'verified' then return null; end if;
   if a.vendor_id is not null then
     if a.used is not null or a.audience<>w.lifecycle or a.admitted_at<now()-interval '60 seconds' or a.revision<>l.verified_revision then return null; end if;
     budget:=a.reserved;
   elsif w.lifecycle='trial' then
     select least(budget,w.allowance_seconds-coalesce(sum(coalesce(used,reserved)),0)) into budget
       from workspace_admissions where workspace_id=w.id and audience='trial';
   end if;
   if w.lifecycle='trial' then budget:=least(budget,floor(extract(epoch from w.trial_end-now()))::int); end if;
   if budget<60 then return null; end if;
   if a.vendor_id is null then
     insert into workspace_admissions(vendor_id,workspace_id,audience,line_id,revision,reserved) values(vendor,w.id,w.lifecycle,l.id,l.verified_revision,budget);
   end if;
   select * into s from workspace_settings where workspace_id=w.id and revision=l.verified_revision;
   return jsonb_build_object('agent',l.agent_id,'binding',l.advanced,'settings',s.editable,'name',w.business_name,'slug',w.slug,'zone',w.timezone,'seconds',budget);
 end if;
 if a.vendor_id is null or l.agent_id is distinct from args->>'agent' or op not in ('ended','analyzed') or elapsed is null then return null; end if;
 update workspace_admissions set used=greatest(used,ceil(elapsed/1000.0)::int) where vendor_id=vendor;
 insert into workspace_calls(workspace_id,line_id,vendor_call_id,audience,started_at,ended_at,duration_ms,caller_last4,outcome,summary,transcript,callback_evidence,callback_state,analyzed)
 values(w.id,l.id,vendor,a.audience,(args->>'start')::timestamptz,(args->>'end')::timestamptz,elapsed,args->>'last4',args->>'outcome',args->>'summary',args->'transcript',args->'callback',
   case when args->'callback' is not null then 'pending' else 'none' end,op='analyzed')
 on conflict(vendor_call_id) do update set analyzed=true,summary=coalesce(excluded.summary,workspace_calls.summary),
 transcript=case when jsonb_array_length(excluded.transcript)>0 then excluded.transcript else workspace_calls.transcript end,
 callback_evidence=excluded.callback_evidence,callback_state=excluded.callback_state,outcome=excluded.outcome
 where excluded.analyzed and not workspace_calls.analyzed and workspace_calls.workspace_id=w.id
 returning * into c;
 if c.analyzed and w.lifecycle=a.audience and w.alerts and w.notify_email is not null then
   insert into workspace_alerts(call_id,grant_id)
     select c.id,g.id from workspace_access g where g.workspace_id=w.id and g.audience=c.audience
       and g.revoked_at is null and g.expires_at>now() and g.created_at<=a.admitted_at
     on conflict do nothing returning call_id into cid;
 end if;
 return jsonb_build_object('alert',cid);
end $$;

create function public.customer_delivery(cid uuid,op text) returns text language plpgsql security invoker set search_path=public,pg_temp as $$
declare recipient text;
begin
 if op='claim' then
   update workspace_alerts n set state='sending',updated_at=now() from workspace_calls c join workspaces w on w.id=c.workspace_id
    where c.id=cid and n.call_id=c.id and n.state in ('queued','failed') and w.alerts and w.lifecycle=c.audience
    and (w.lifecycle='production' or w.trial_end>now()) and exists(select 1 from workspace_access g where g.id=n.grant_id and g.workspace_id=w.id and g.audience=w.lifecycle and g.revoked_at is null and g.expires_at>now())
    returning w.notify_email into recipient;
 elsif op in ('accepted','failed','unknown') then
   update workspace_alerts set state=op,updated_at=now() where call_id=cid and state='sending';
 end if;
 return recipient;
end $$;

do $$ declare fn regprocedure;
begin
 foreach fn in array array['public.customer_command(uuid,int,text,text,jsonb)'::regprocedure,'public.customer_owner(text,text,jsonb)'::regprocedure,
   'public.customer_event(text,jsonb)'::regprocedure,'public.customer_delivery(uuid,text)'::regprocedure] loop
 execute format('revoke all on function %s from public,anon,authenticated',fn);
 execute format('grant execute on function %s to service_role',fn);
 end loop;
end $$;
create function public.customer_detail(wid uuid) returns jsonb language sql stable security invoker set search_path='' as $$
select jsonb_build_object('email',w.notify_email,'enabled',w.alerts,'paused',w.paused,
 'settings',(select editable from public.workspace_settings where workspace_id=w.id order by revision desc limit 1),
 'usage',(select coalesce(sum(coalesce(used,reserved)),0) from public.workspace_admissions where workspace_id=w.id and audience='trial'),
 'alert',(select jsonb_build_object('state',a.state,'id',c.id) from public.workspace_alerts a join public.workspace_calls c on c.id=a.call_id
   where c.workspace_id=w.id and c.audience=w.lifecycle order by a.updated_at desc limit 1))
from public.workspaces w where w.id=wid
$$;
revoke all on function public.customer_detail(uuid) from public,anon,authenticated;
grant execute on function public.customer_detail(uuid) to service_role;
commit;
