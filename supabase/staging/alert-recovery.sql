-- One durable record per analyzed call. Never resend an ambiguous SMTP handoff.
begin;
alter table public.workspace_alerts add column attempts int not null default 0 check (attempts between 0 and 3),
 add column retry_at timestamptz, add column failure text;
create index pending_notifications on public.workspace_alerts(retry_at,updated_at) where state in ('queued','sending');

-- Retire undelivered mail on opt-out, grant rotation or destination change.
create function public.cancel_workspace_alerts() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 update public.workspace_alerts a set state='failed',failure='cancelled',retry_at=null,updated_at=now()
 from public.workspace_calls c where c.workspace_id=new.id and a.call_id=c.id and a.state in ('queued','failed');
 return new;
end $$;
revoke all on function public.cancel_workspace_alerts() from public,anon,authenticated;
create trigger cancel_alerts after update of alerts,notify_email on public.workspaces
 for each row when (old.alerts and (not new.alerts or old.notify_email is distinct from new.notify_email))
 execute function public.cancel_workspace_alerts();

create or replace function public.customer_delivery(cid uuid,op text) returns text language plpgsql security invoker set search_path=public,pg_temp as $$
declare recipient text;
begin
 if op='claim' then
   -- Same lock order as owner opt-out, revocation and suspension.
   perform 1 from workspaces w join workspace_calls c on c.workspace_id=w.id where c.id=cid for update of w;
   update workspace_alerts n set state='sending',updated_at=clock_timestamp(),attempts=attempts+1,retry_at=null,failure=null
    from workspace_calls c join workspaces w on w.id=c.workspace_id
    where c.id=cid and n.call_id=c.id and (n.state='queued' or (n.state='failed' and n.failure='configuration'))
    and n.attempts<3 and coalesce(n.retry_at,'-infinity')<=clock_timestamp() and w.alerts and w.notify_email is not null and w.lifecycle=c.audience
    and (w.lifecycle='production' or w.trial_end>now()) and exists(select 1 from workspace_access g where g.id=n.grant_id and g.workspace_id=w.id and g.audience=w.lifecycle and g.revoked_at is null and g.expires_at>now())
    returning w.notify_email into recipient;
 elsif op in ('accepted','transient','configuration','failed','unknown') then
   update workspace_alerts set
    state=case when op='transient' and attempts<3 then 'queued' when op in ('accepted','unknown') then op else 'failed' end,
    retry_at=case when op='transient' and attempts<3 then clock_timestamp()+make_interval(secs=>case attempts when 1 then 2 else 8 end) end,
    failure=case when op<>'accepted' then op end,updated_at=clock_timestamp()
   where call_id=cid and state='sending' returning state into recipient;
 end if;
 return recipient;
end $$;

create function public.customer_pending() returns jsonb language plpgsql security invoker set search_path='' as $$
begin
 update public.workspace_alerts set state='unknown',failure='unknown',updated_at=now()
  where state='sending' and updated_at<now()-interval '2 minutes';
 return (select coalesce(jsonb_agg(q.call_id),'[]'::jsonb) from (
   select a.call_id from public.workspace_alerts a join public.workspace_calls c on a.call_id=c.id
    join public.workspaces w on w.id=c.workspace_id join public.workspace_access g on g.id=a.grant_id
    where a.state='queued' and coalesce(a.retry_at,a.updated_at)<=now() and a.attempts<3 and g.revoked_at is null
      and g.expires_at>now() and w.alerts and w.lifecycle=c.audience and (w.lifecycle='production' or w.trial_end>now())
    order by a.updated_at limit 4
 ) q);
end $$;
revoke all on function public.customer_pending() from public,anon,authenticated;
grant execute on function public.customer_pending() to service_role;

create or replace function public.customer_detail(wid uuid) returns jsonb language sql stable security invoker set search_path='' as $$
select jsonb_build_object('email',w.notify_email,'enabled',w.alerts,'paused',w.paused,
 'settings',(select editable from public.workspace_settings where workspace_id=w.id order by revision desc limit 1),
 'usage',(select coalesce(sum(coalesce(used,reserved)),0) from public.workspace_admissions where workspace_id=w.id and audience='trial'),
 'alert',(select jsonb_build_object('state',case when a.state='sending' and a.updated_at<now()-interval '2 minutes' then 'unknown' else a.state end,
    'id',c.id,'attempts',a.attempts,'failure',a.failure,'retry',a.retry_at) from public.workspace_alerts a join public.workspace_calls c on c.id=a.call_id
   where c.workspace_id=w.id and c.audience=w.lifecycle and a.failure is distinct from 'cancelled'
   order by (a.state in ('unknown','failed')) desc, a.updated_at desc limit 1))
from public.workspaces w where w.id=wid
$$;
commit;
