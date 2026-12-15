-- Saved reports and leads, 2026-12-15.
--
-- A report is the workload lines, stored as JSON, under a random id. The id is
-- generated in the route, not by Postgres, so it can be unguessable without a
-- second function. Nothing personal goes in this table: no email, no name, no
-- company.
--
-- A lead is an address and what it asked for. It points at a report if one was
-- shared, and carries no other content. The report never points back at the
-- lead, so publishing a report link cannot publish an address.
--
-- Rollback:
--   drop table public.leads, public.reports;

create table if not exists public.reports (
  id text primary key,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.leads (
  id bigint generated always as identity primary key,
  email text not null,
  kind text not null default 'report' check (kind in ('report', 'price-alert')),
  report_id text references public.reports (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists leads_report_idx on public.leads (report_id);
create index if not exists leads_created_idx on public.leads (created_at desc);

alter table public.reports enable row level security;
alter table public.leads enable row level security;

-- Only the server touches these. The share page reads through the service key
-- on the server, so a browser never gets a direct line to either table.
revoke all on public.reports, public.leads from public, anon, authenticated;

grant select, insert on public.reports to service_role;
grant select, insert on public.leads to service_role;
grant usage, select on all sequences in schema public to service_role;

-- Check afterwards. Expected: two tables with rowsecurity true, and the policy
-- count zero on both, because access is by grant and not by policy.
select
  c.relname as table_name,
  c.relrowsecurity as rowsecurity,
  (select count(*) from pg_policy p where p.polrelid = c.oid) as policies
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname in ('reports', 'leads');
