# TokenWise

**Make Every Token Count.**

TokenWise is a free tool that tells you what your LLM API workload *should* cost. Describe your workload in plain English or fill in the form, and get an instant, deterministic breakdown of the models that would meet your quality bar, the pricing levers you are missing (prompt caching, batch pricing, routing), and your total monthly and annual savings.

It is built for engineers and founders who are paying for LLM APIs and have never revisited their model choice since launch.

> **Status:** Day 1 scaffold. The app is deployed and empty; features land Day 2-6.

## Live

- Deployed: _add Vercel URL on Day 1_
- Repo: https://github.com/<your-username>/tokenwise-llm-cost-optimizer

## Screenshots

_3+ screenshots on Day 6._

## Demo video

_Add link on Day 6._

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
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest, single run |

### Environment variables

All names are listed in [`.env.example`](./.env.example). Real values live only in `.env.local` (gitignored) and in Vercel's project settings. Nothing secret is ever exposed to the browser.

## Deploy

Push to `main` and Vercel builds automatically. Set the same environment variables in the Vercel dashboard under Project → Settings → Environment Variables.

## Decisions

_Five trade-offs, written on Day 6._
