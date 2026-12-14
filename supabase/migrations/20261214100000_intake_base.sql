-- Intake counters, created in the Supabase SQL editor on 2026-12-14 and
-- captured here from that editor tab so the schema lives in the repo.
--
-- This is the base migration: run it before
-- 20261214130000_intake_hardening.sql, which adds the explicit search_path
-- and takes execute away from the API roles.
--
-- Rollback: drop function public.bump_rate(text, timestamptz, integer);
-- drop function public.bump_llm_usage(date, numeric);
-- drop table public.rate_limits, public.llm_usage;

create table if not exists llm_usage (
  day date primary key,
  calls integer not null default 0,
  cost_usd numeric(10,6) not null default 0
);

create table if not exists rate_limits (
  key text primary key,
  window_start timestamptz not null,
  count integer not null default 0
);

alter table llm_usage enable row level security;
alter table rate_limits enable row level security;

create or replace function bump_llm_usage(p_day date, p_cost numeric)
returns table (calls integer, cost_usd numeric)
language sql as $$
  insert into llm_usage as u (day, calls, cost_usd)
  values (p_day, 1, p_cost)
  on conflict (day) do update
    set calls = u.calls + 1,
        cost_usd = u.cost_usd + excluded.cost_usd
  returning u.calls, u.cost_usd;
$$;

create or replace function bump_rate(p_key text, p_window timestamptz, p_limit integer)
returns table (allowed boolean, used integer)
language plpgsql as $$
declare v_count integer;
begin
  insert into rate_limits as r (key, window_start, count)
  values (p_key, p_window, 1)
  on conflict (key) do update
    set count = case when r.window_start < p_window then 1 else r.count + 1 end,
        window_start = case when r.window_start < p_window then p_window else r.window_start end
  returning r.count into v_count;

  return query select v_count <= p_limit, v_count;
end;
$$;

grant select, insert, update on public.llm_usage, public.rate_limits to service_role;
grant execute on function public.bump_llm_usage(date, numeric) to service_role;
grant execute on function public.bump_rate(text, timestamptz, integer) to service_role;
