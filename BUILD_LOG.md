# Build Log

## Day 1 — 2026-12-11

**Hours worked:** 3.5

**Shipped today:** Picked the name and tagline: TokenWise, "Make Every Token Count." Set up the Next.js App Router repo with TypeScript, Tailwind, Zod, Vitest and ESLint. Stubbed all 13 required docs at the repo root. Added the GitHub Actions workflow for lint, typecheck and tests. Pushed to a public GitHub repo and got CI green on the latest commit. Deployed to Vercel at https://tokenwise-llm.vercel.app.

**Learned:** PowerShell blocks npm.ps1 on this machine, so npm and npx have to run as npm.cmd and npx.cmd. Also found that the default Next.js .gitignore contains .env*, which silently ignores .env.example too. Had to un-ignore that, because a missing .env.example is on the disqualification list. The first CI run went red on typecheck with TS2304: Cannot find name 'LayoutProps'. Next 16 generates route types into .next/types, which existed locally after a build but not on a clean CI checkout. Fixed by running next typegen before tsc --noEmit. My local check could never have caught it, only a clean checkout could. The deployed page also shipped with og:url set to http://localhost:3000, because NEXT_PUBLIC_APP_URL was never set at build time. Fixed by falling back to the VERCEL_PROJECT_PRODUCTION_URL that Vercel injects, so the metadata base cannot be wrong again.

**Stuck on:** Nothing blocking. Two things still open for today: the Vercel deploy, and booking the three customer calls.

**Tomorrow:** Verify prices on the official pages into PRICING_SOURCES.md, write the typed pricing data for six providers, and build the pure cost engine with at least five tests including a no-double-count proof.

## Assumptions

- Meterline's committed-use discount is a flat 20% off list price.
- Routing split is 70% of easy requests to the small model and 30% staying on the current model.
- All prices are in US dollars.
- A month is 30 days.
- One token estimate is used across all providers.
