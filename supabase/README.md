# Supabase

Two tables and two functions run the intake limits:

- `rate_limits(key, count, window_start)` backs the five-per-hour check.
- `llm_usage(day, calls, cost_usd)` backs the daily call and spend ceilings.
- `bump_rate(p_key, p_window, p_limit)` increments one key and returns whether it is inside the limit.
- `bump_llm_usage(p_day, p_cost)` adds one call and its priced cost to the day.

The tables and functions were created in the Supabase SQL editor on 2026-12-14, before this folder existed. `migrations/20261214130000_intake_hardening.sql` is the first version-controlled piece: it turns on row-level security, restricts both functions to `service_role`, and gives them an explicit `search_path`.

It was applied in the SQL editor on 2026-12-14. Afterwards the two counters listed `postgres, service_role` as grantees with `search_path=public`, and `anon` and `authenticated` were gone. A live intake call straight after the migration returned 200, `llm_usage` moved from 14 to 15 calls, and a new `rate_limits` row appeared for the 13:00 UTC window, so the service role still reaches both counters. `postgres` is the function owner; the service role is what the route uses, and the API roles that should not call them can no longer.

The base table and function definitions are not in this folder yet. They should be captured from the live project with `pg_get_functiondef` and added as a second migration, rather than retyped from memory here. A fresh project therefore needs that base migration before the hardening one; this is a known gap, listed in `ARCHITECTURE.md`, not a complete schema.
