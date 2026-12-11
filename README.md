# TokenWise

Make Every Token Count.

TokenWise is a free tool that tells you what your LLM API workload should cost. Describe your workload in plain English or fill in the form, and get an instant, deterministic breakdown of the models that would meet your quality bar, the pricing levers you are missing (prompt caching, batch pricing, routing), and your total monthly and annual savings.

It is built for engineers and founders who pay for LLM APIs and have not revisited their model choice since launch.

Status: Day 1 scaffold. The app is deployed and empty. Features land Day 2 to 6.

## Live

- Repo: https://github.com/Harsha-Battala/tokenwise-llm-cost-optimizer
- Deployed: not deployed yet (Day 1, pending Vercel import)

## Screenshots

Not captured yet. Due Day 6.

## Demo video

Not recorded yet. Due Day 6.

## Quick start

```bash
npm install
cp .env.example .env.local   # fill in your own values
npm run dev                  # http://localhost:3000
```

Useful scripts:

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generates route types, then `tsc --noEmit` |
| `npm test` | Vitest, single run |

### Environment variables

All names are listed in [`.env.example`](./.env.example). Real values live only in `.env.local` (gitignored) and in Vercel's project settings. Nothing secret is ever exposed to the browser.

## Deploy

Push to `main` and Vercel builds automatically. Set the same environment variables in the Vercel dashboard under Project, Settings, Environment Variables.

## Decisions

To be written on Day 6: five trade-offs and why they were made.
