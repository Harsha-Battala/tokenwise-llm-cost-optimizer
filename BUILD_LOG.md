# Build Log

## Day 1 — 2026-12-11

**Hours worked:** 3.5

**Shipped today:** Chose the product name and tagline: TokenWise — "Make Every Token Count." Created the Next.js (App Router) + TypeScript + Tailwind repo, added Zod, Vitest and ESLint, stubbed every required deliverable document at the repo root, added a GitHub Actions workflow for lint, type-check and tests, pushed to a public GitHub repo and got CI green on the latest commit. The Vercel deploy is still pending and will be done before Day 1 is closed.

**Learned:** PowerShell blocks `npm.ps1` on this machine, so `npm` and `npx` have to be run as `npm.cmd` / `npx.cmd`. Also learned that the Next.js default `.gitignore` contains `.env*`, which silently ignores `.env.example` too — that had to be un-ignored, because a missing `.env.example` is on the disqualification list. The first CI run went red on type-check with `TS2304: Cannot find name 'LayoutProps'`: Next 16 generates route types into `.next/types`, which existed locally after a build but not on a clean CI checkout. Fixed by running `next typegen && tsc --noEmit`. Local type-check could not have caught this — only a clean checkout could.

**Stuck on:** Nothing blocking. Two items are still open for today: the Vercel deploy, and booking the three customer calls.

**Tomorrow:** Verify prices on official pages into PRICING_SOURCES.md, build the typed pricing data for six providers, and ship the pure cost engine with at least five tests including a no-double-count proof.

## Assumptions

- Meterline's committed-use discount is a flat 20% off list price.
- Routing split is 70% of easy requests to the small model and 30% staying on the current model.
- All prices are in US dollars.
- A month is 30 days.
- One token estimate is used across all providers.
