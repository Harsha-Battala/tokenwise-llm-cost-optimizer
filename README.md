# TokenWise

Make Every Token Count.

TokenWise is a free tool that tells you what your LLM API workload should cost. Describe the workload in plain English or fill in the form, and get an instant, deterministic breakdown of the models that meet your quality bar, the pricing levers you are missing, and your monthly and annual savings.

It is built for engineers and founders who pay for LLM APIs and have not revisited their model choice since launch.

## Live

- Repo: https://github.com/Harsha-Battala/tokenwise-llm-cost-optimizer
- Deployed: https://tokenwise-llm.vercel.app

## Demo

A 2:19 walkthrough of the deployed site: plain-English intake, a two-line workload, the priced result, a shared report, its preview image and the price-alert signup.

[Watch the TokenWise demo](https://drive.google.com/file/d/1qAqg3pRVQcOaFpPBL5kMObNenlYhSm-q/view?usp=sharing)

## What it looks like

Four screens from the deployed site at desktop width: the landing page, the form, a priced workload, and the same report opened from a share link. The last two show the same numbers because they render the same component from the same workload.

![The landing page](docs/screenshots/home.png)

![The workload form, with the plain-English box above it](docs/screenshots/form.png)

![A two-line workload, priced](docs/screenshots/results.png)

![The same report opened from its share link](docs/screenshots/shared-report.png)

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev
```

The app runs at http://localhost:3000. The manual form needs no environment variables. The AI intake needs a Gemini key and a Supabase project for its two counters, both listed in `.env.example`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generates route types, then `tsc --noEmit` |
| `npm test` | Vitest, single run |

## How it works

1. `src/lib/pricing.ts` holds 17 models from six providers, with input, output, cache and batch prices, a source URL and a checked date for each one.
2. `src/lib/engine.ts` prices every allowed plan, including staying on today's model, at each allowed mix of caching and batch, and keeps the cheapest. It then reports the saving in four stages: base model, caching, batch, then the Meterline discount. The per-lever savings are differences between consecutive stages, so they add up to the total.
3. The results page reports a per-line breakdown and one of three honest verdicts: already efficient, normal, or worth a conversation.
4. A report can be saved under a random 22-character id and opened at `/r/<id>`. The row holds the workload and nothing personal; the page recomputes the costs with the current table, so a link cannot drift from the live tool. The link can also be emailed, and both the report form and the price alert write one address to a separate `leads` table.

No model is used for the cost math, the tier decisions or the recommendations. The only model call in the product is the optional plain-English intake, and if it fails the manual form still works.

## Deploy

Push to `main` and Vercel builds automatically. Set the environment variables from `.env.example` in the Vercel dashboard under Project, Settings, Environment Variables. Nothing secret is exposed to the browser: the intake key is server-only and the Supabase service key is never used client-side.

## Decisions

1. Deterministic engine, no LLM for math. A model that changes its answer between runs is the wrong tool for a bill. The engine is pure TypeScript and returns the same cents for the same input, which also makes it testable in milliseconds.

2. Prices live in a typed file, not a database. There are 17 models, they change weekly at most, and every row carries its source and checked date. A database would add a network hop and a migration for something a code review can verify.

3. Next.js App Router on Vercel, with the engine as a plain library. The same functions run in tests, on the server and in the browser. There is one implementation of the math, so the chart and the headline cannot disagree.

4. Quality tiers are global, lineup position is separate. A provider's flagship is not automatically a frontier model. Mistral Large 4 is a flagship at $0.70/$2.10, which is mid-tier money, so it is Tier 2. The engine's quality gate reads the tier, not the label.

5. Manual form first, AI intake second. The form is the product; the plain-English box is a shortcut on top. Every intake failure, timeout or cap falls back to the form, so the tool never depends on a model being available.
