-- Intake counter hardening, 2026-12-14.
--
-- Apply in the Supabase SQL editor as the project owner. The two tables were
-- created once in the dashboard; this file does not recreate them, it makes the
-- privileges and search paths explicit and keeps the service key as the only
-- caller.
--
-- Rollback, if the deployed route stops reading the counters: run the same DO
-- loops with `grant execute ... to public` instead of the revoke, and
-- `alter function ... reset search_path` instead of the set. The signatures are
-- read from pg_proc, so they do not need typing by hand.

-- Nothing anonymous or signed-in should read either counter directly.
alter table public.llm_usage enable row level security;
alter table public.rate_limits enable row level security;

-- Restrict the counter functions to the role the server actually uses. The
-- loop uses each function's real identity arguments, so this does not need the
-- signatures typed by hand, and it cannot silently target the wrong overload.
do $$
declare
  fn record;
begin
  for fn in
    select p.oid::regprocedure as signature, p.proname
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in ('bump_rate', 'bump_llm_usage')
  loop
    execute format(
      'revoke execute on function %s from public, anon, authenticated',
      fn.signature
    );
    execute format('grant execute on function %s to service_role', fn.signature);
    -- Explicit path. The function bodies use unqualified table names, so
    -- setting this to the schema they live in is the safe change that does not
    -- require rewriting bodies that were not captured as files.
    execute format('alter function %s set search_path = public', fn.signature);
    raise notice 'hardened %', fn.signature;
  end loop;
end $$;

-- Supabase's own event-trigger helper should not be callable by API roles. The
-- trigger itself runs as its owner, so it keeps working.
do $$
declare
  fn record;
begin
  for fn in
    select p.oid::regprocedure as signature
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname = 'rls_auto_enable'
  loop
    execute format(
      'revoke execute on function %s from public, anon, authenticated',
      fn.signature
    );
    raise notice 'hardened %', fn.signature;
  end loop;
end $$;

-- Check afterwards. Expected: the two counter functions list only service_role,
-- and neither has an empty proconfig.
select
  p.oid::regprocedure as function,
  p.prosecdef as security_definer,
  p.proconfig as settings,
  coalesce(
    (
      select string_agg(grantee, ', ' order by grantee)
      from (
        select distinct r.rolname as grantee
        from aclexplode(p.proacl) a
        join pg_roles r on r.oid = a.grantee
      ) g
    ),
    '(default: public)'
  ) as grantees
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in ('bump_rate', 'bump_llm_usage', 'rls_auto_enable');
