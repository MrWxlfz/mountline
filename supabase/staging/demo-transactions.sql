begin;
-- Serialize the entire release and reassignment. An invalid destination rolls back both.
create function public.demo_assign(sid uuid, enabled boolean) returns public.demo_sessions language plpgsql security invoker set search_path='' as $$
declare saved public.demo_sessions;
begin
 perform pg_advisory_xact_lock(7171094);
 perform 1 from public.demo_sessions s join public.demo_profiles p on s.profile_id=p.id
   where s.id=sid and s.ended_at is null and (not enabled or p.status<>'archived') for update of p,s;
 if not found then raise exception 'Session closed'; end if;
 if enabled then update public.demo_sessions set dial_in_active=false,dial_in_expires_at=null where dial_in_active and id<>sid; end if;
 update public.demo_sessions set dial_in_active=enabled,dial_in_expires_at=case when enabled then now()+interval '7 days' end
   where id=sid returning * into saved;
 return saved;
end $$;
create function public.demo_rotate(pid uuid, actor text, code text, digest text, expiry timestamptz)
returns public.demo_owner_access language plpgsql security invoker set search_path='' as $$
declare saved public.demo_owner_access;
begin
 perform 1 from public.demo_profiles where id=pid and (digest is null or status<>'archived') for update;
 if not found then raise exception 'Profile unavailable'; end if;
 update public.demo_owner_access set revoked_at=now() where profile_id=pid and revoked_at is null;
 if digest is not null then
   insert into public.demo_owner_access(profile_id,code_hash,token_hash,expires_at,created_by) values(pid,code,digest,expiry,actor) returning * into saved;
 end if;
 return saved;
end $$;
revoke all on function public.demo_assign(uuid,boolean),public.demo_rotate(uuid,text,text,text,timestamptz) from public,anon,authenticated;
grant execute on function public.demo_assign(uuid,boolean),public.demo_rotate(uuid,text,text,text,timestamptz) to service_role;
commit;
