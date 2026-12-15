# Architecture

TokenWise has two halves. The cost engine is deterministic TypeScript that runs with no network and no model. The intake layer is a single server route that turns a plain-English description into structured workload lines, and it is optional: if it fails, the manual form still works.

## Diagram

```
Browser
  |
  |  manual form  or  plain-English box
  v
Next.js App Router (server)
  |
  |-- /api/intake --> Gemini, JSON schema, Zod validation --> workload lines
  |                   (optional, capped, falls back to the form)
  |
  v
src/lib/engine.ts (pure functions, no network, no AI)
  |     reads src/lib/pricing.ts (17 models, checked 2026-12-12)
  |
  v
report object
  |
  |-- results page (engine runs in the browser, so a reload recomputes from the saved draft)
  |-- optional save --> Supabase report row + public URL
  |-- optional email --> Resend, report link only
  v
share page with Open Graph image
```

The important boundary is the one between the intake route and the engine. The model turns words into numbers. It never decides a price, a model tier, or a saving. Those come from the price table and the engine, which produce the same answer for the same input every time.

## Data flow

Either the visitor types each line, or pastes a paragraph and the intake model fills the same fields. The model's answer is validated by the same schema that guards typed input, the fields it reports as guessed are marked in the form, and nothing reaches the engine until the form is submitted.

1. A workload line arrives with a task type, requests per month, input and output tokens per request, the model used today, the repeated-prefix share, the batchable share and a quality requirement.
2. `engine.ts` prices today's setup, then applies four stages in order: base model (downgrade or routing), caching on the chosen model, batch on the waitable share, and the Meterline discount last. The plan itself is chosen by pricing every allowed model, and each routing split, at every allowed combination of caching and batch, then keeping the cheapest. Staying on today's model is one of those candidates, so the plan can never cost more than the current bill.
3. Each stage is priced from the stage before it, so the per-lever savings are differences between consecutive stages and add up to the total. A model can cost more per token and still win once its cache price is counted. The plan is allowed to take that option, because the lower bill is the honest answer, and the report shows a negative model bar with a note instead of clamping it to zero. If the model a user starts on is below the quality bar they set, the line says so and shows the compliant options rather than claiming the setup already meets the bar.
4. The report carries per-line costs, the top model options, the lever breakdown and a verdict: already efficient, normal, or a Meterline conversation.
5. If the visitor asks for it, the report is saved without email or company to a random id, and the link is emailed. The public page reads only the saved report row.

## Stack

Next.js App Router on Vercel. The engine is a library, so the same code runs in a test, on the server and in the browser without a second implementation. TypeScript keeps the price table and the engine types honest. Tailwind handles styling with no component library to bloat the bundle. Zod validates both the intake output and the lead form. Vitest runs the engine tests in under a second. Supabase provides Postgres and row-level access for saved reports and leads. Resend sends the report link. Gemini is the only model called, through a server-only key.

## Cost and latency bounds

The intake route is the only paid call in the product, and it is bounded on every side:

- Input is capped at about 1,500 characters, which is one paragraph of workload description, and the HTTP body is capped at 8 KB before it is parsed. The byte count comes from the stream, not just `Content-Length`, so a missing or wrong header cannot get a large body through.
- Output is capped at a small token budget, and the reply must match a JSON schema before Zod accepts it.
- The model is a cheap Gemini tier, not a frontier model, because the job is extraction, not reasoning.
- Per-IP rate limit of five requests per hour, so one visitor cannot loop the endpoint. The key comes from `x-vercel-forwarded-for` or `x-real-ip`, which Vercel sets itself; the raw `x-forwarded-for` is only read off Vercel, so a caller cannot pick a fresh bucket with a header.
- A daily spend counter blocks the route before the call that would cross $2, well under the $5 limit, and the same read enforces 1,000 calls a day.
- Both counters live in Supabase, in `rate_limits` and `llm_usage`. The per-IP bump is one SQL function call; the spend is read before the model call and incremented after it. The brief allows Upstash or a Supabase table; Supabase wins because the same project is already needed for saved reports and leads, and a second account and second bill for two integer counters is not worth it. The trade-off is one extra database round trip per intake request, which is tens of milliseconds against a multi-second model call.
- If the store does not answer, the route refuses the call. A reader that cannot count is a reader that can run up a bill, so failing closed is the cheaper mistake.
- At the caps, 1,000 calls of 1,500 characters and 600 output tokens cost $1.61, so the hard ceiling is arithmetic rather than a promise. A budget alert is also set on the Google project, and it is described here as an alert, not a stop: the stop is the counter.
- A timeout turns into a clear message and the manual form, so latency never blocks the report.

The spend check has a known gap: the read and the increment are separate statements, so two requests arriving in the same instant can both pass a cap that is almost full. The overshoot is bounded by the worst-case call cost, about two tenths of a cent: even a thousand simultaneous calls stay under $2, and several thousand would be needed to approach $5. The per-IP limit holds one source to five, and the counter is the thing that makes the ceiling arithmetic. A write that fails after a successful call is logged but not retried, so it undercounts the day. The correct fix is an atomic reserve-and-settle in Postgres: reserve the worst case in one statement, then settle to the actual cost, with an idempotency key for retries. That is the next change if the tool goes past a demo, and it is recorded here as a gap rather than described as solved. The database setup was created in the dashboard first, and the scripts are now in `supabase/migrations/`: the base tables and functions, the hardening that revokes the API roles and sets `search_path`, and the reports and leads tables. A fresh project can be built from those three files in order.

## Saving and sharing

Saving is a separate POST from pricing, because most visits never ask for it. `/api/report` validates the same workload schema the form uses, writes `{ id, payload, created_at }` to `reports`, and returns the id. The id is 16 bytes of randomness as base64url, 22 characters, generated in the route; nothing personal is in the row.

`/r/[id]` is a server component. It reads the payload, parses it with the same schema, and renders `ReportBody`, the component the results page also uses. The numbers are not stored: they are recomputed from the stored workload with the current price table, so a link opened in six months shows what the tool would quote then, and a shared page cannot disagree with the live page. An id that is malformed or missing renders the not-found page, with the page marked noindex. The HTTP status there is 200 rather than 404, because the prerendered shell is already streaming when the id is known; the page a reader sees is the right one, and nothing about it is cached as a report. The noindex header is also why a share page scores about 63 on Lighthouse SEO: a page that refuses indexing is scored as one, and that is the intent. The three scores the brief asks for are unaffected. A database that does not answer gets its own message and a link back to the form, not a not-found page, because the link is probably fine.

The page is excluded from instant validation with `instant = false`. Cache Components wants every route to prerender an instant shell; this one exists only to fetch an id the build cannot know, so it renders at request time. Its Open Graph image is generated the same way and returns a card even when the store fails.

Leads are a second table: `email`, `kind` (`report` or `price-alert`), an optional `report_id`, and the time. The report row never references the lead, so publishing a report cannot publish an address. `/api/lead` writes the row before it sends, which means a Resend refusal still keeps the address; the response says `saved: true` with a 502 and a plain sentence in that case.

Email is one send per request through Resend's HTTP API, with a per-IP limit of five an hour and a global cap of 200 a day, both on the existing `rate_limits` counter. The bodies are plain text and simple HTML with the link and nothing else: no pixel, no tracking, no marketing.

The engine itself has no network calls and takes microseconds, so the results page does not wait on anything.

## Why the report renders in the browser

The draft lives in localStorage, and nothing is sent anywhere until the visitor asks for a report. Reading the draft during a server render would produce HTML the browser cannot match, and a random line id generated during the prerender is an unstable value. So the form and the report both suspend on the server with React's `browser()` inside a Suspense boundary, then render in the browser. The engine is pure, so the same functions run in the test suite and in the page, and `/results` recomputes from the stored draft on every visit instead of keeping a derived copy that can go stale after an edit.

## At 10,000 reports a day

The engine stays the same, because it is pure and stateless. What changes is around it:

- Keep the counters in Postgres but put a short-lived cache in front of the per-IP check, and partition `llm_usage` by day so the row being incremented stays hot.
- Put report saves and email sends on a queue, so a slow email provider never slows the response.
- Index `reports.id` and `leads.report_id`, and expire saved reports after a set period to keep the table small.
- Cache the price table in memory at build time, since it changes weekly at most.
- Render the Open Graph image once per report and cache it at the edge instead of regenerating on every share.
- Keep the intake route in its own function with its own concurrency limit, so a spike in AI traffic cannot starve the deterministic path.

## Current state

The price table, the engine, the multi-line form, the results page and the plain-English intake are built and tested. A report can be saved under a random id, opened from a link, sent by email and collected as a lead; the price-drop form writes to the same lead table. What is not built is the alert itself: there is no scheduled job watching prices, so the confirmation says one email when something changes and that email is written by hand. That is deliberate for a six-day build and it is the first thing to automate if the tool keeps running.
