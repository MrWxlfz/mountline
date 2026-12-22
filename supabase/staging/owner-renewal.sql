-- Only the invitation expires in seven days. Paid owners renew short sessions
-- with a password, subject to the original grant and lifecycle on every access.
begin;
alter table public.workspace_access add column password_verifier text
 check(password_verifier is null or (audience='production' and password_verifier ~ '^s1:[a-f0-9]{32}:[a-f0-9]{64}$'));
create or replace function public.customer_owner(address text,op text,args jsonb)
returns jsonb language plpgsql security invoker set search_path=public,pg_temp as $$
declare w workspaces; g workspace_access; attempts_now int; recent jsonb; settings workspace_settings; l workspace_lines; remaining int;
begin
 select * into w from workspaces where slug=address for update;
 if not found or w.lifecycle not in ('production','trial') or (w.lifecycle='trial' and not(now()>=w.trial_start and now()<w.trial_end)) then return null; end if;
 select * into g from workspace_access where workspace_id=w.id and audience=w.lifecycle and revoked_at is null and expires_at>now();
 if not found then return null; end if;
 -- The verifier is returned only to the service role. Never send it to a browser.
 if op in ('exchange','credential') then
   if op='credential' then
     if w.lifecycle<>'production' or g.password_verifier is null then return null; end if;
   elsif g.password_verifier is not null then return null;
   end if;
   if op='credential' or args->>'digest' is distinct from g.token_digest then
     if args->>'requester' is null then return null; end if;
     insert into workspace_failures values(w.id,args->>'requester',1,now())
     on conflict(workspace_id,requester_digest) do update set
       attempts=case when workspace_failures.window_start<now()-interval '15 minutes' then 1 else workspace_failures.attempts+1 end,
       window_start=case when workspace_failures.window_start<now()-interval '15 minutes' then now() else workspace_failures.window_start end
       returning attempts into attempts_now;
     if attempts_now>5 then return null; end if;
     if op='credential' then
       return jsonb_build_object('workspace',w.id,'grant',g.id,'verifier',g.password_verifier);
     end if;
     if args->>'code' is distinct from g.passcode_hash then return null; end if;
   end if;
   if w.lifecycle='production' then
     if args->>'verifier' is null then return jsonb_build_object('setup',true); end if;
     -- Serialize enrollment with replacement, revocation, suspension and concurrent redemption.
     update workspace_access set password_verifier=args->>'verifier',expires_at='infinity',
       token_digest=replace(gen_random_uuid()::text||gen_random_uuid()::text,'-',''),
       passcode_hash=replace(gen_random_uuid()::text||gen_random_uuid()::text,'-',''),
       first_used_at=now() where id=g.id;
     insert into workspace_events(workspace_id,actor,action) values(w.id,g.id::text,'enroll');
     return jsonb_build_object('workspace',w.id,'grant',g.id);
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

revoke all on function public.customer_owner(text,text,jsonb) from public,anon,authenticated;
grant execute on function public.customer_owner(text,text,jsonb) to service_role;
commit;
