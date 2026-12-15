# Supabase

Two tables and two functions run the intake limits:

- `rate_limits(key, count, window_start)` backs the five-per-hour check.
- `llm_usage(day, calls, cost_usd)` backs the daily call and spend ceilings.
- `bump_rate(p_key, p_window, p_limit)` increments one key and returns whether it is inside the limit.
- `bump_llm_usage(p_day, p_cost)` adds one call and its priced cost to the day.

The tables and functions were created in the Supabase SQL editor on 2026-12-14, before this folder existed. `migrations/20261214100000_intake_base.sql` is that script verbatim, captured from the editor so a fresh project can be built from the repo. `migrations/20261214130000_intake_hardening.sql` is the first change made after the move: it turns on row-level security again (already on), restricts both functions to `service_role`, and gives them an explicit `search_path`. Run the base one first.

It was applied in the SQL editor on 2026-12-14. Afterwards the two counters listed `postgres, service_role` as grantees with `search_path=public`, and `anon` and `authenticated` were gone. A live intake call straight after the migration returned 200, `llm_usage` moved from 14 to 15 calls, and a new `rate_limits` row appeared for the 13:00 UTC window, so the service role still reaches both counters. `postgres` is the function owner; the service role is what the route uses, and the API roles that should not call them can no longer.

A fresh project now needs both files in order, base then hardening, and no manual dashboard step apart from creating the project itself.

## Saved reports and leads

`migrations/20261215120000_reports_and_leads.sql` adds the two tables behind the share link.

- `reports(id, payload, created_at)` holds the workload lines as JSON under a random 22-character id. The id is generated in the route, and nothing personal is in the row.
- `leads(id, email, kind, report_id, created_at)` holds an address and what it asked for, either a report link or a price alert. It points at a report; the report never points back, so publishing a link cannot publish an address.
- Both tables are revoked from `public`, `anon` and `authenticated`, and granted to `service_role` only. The share page reads on the server.

The base file is a copy of what ran in the editable tab, not a fresh `pg_dump`, so it is the schema as written rather than as Postgres normalised it. The hardening file adds the privileges and path the first script left implicit.
