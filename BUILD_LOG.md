# Build Log

## Day 1 — 2026-12-11

**Hours worked:** 3.5

**Shipped today:** Picked the name and tagline: TokenWise, "Make Every Token Count." Set up the Next.js App Router repo with TypeScript, Tailwind, Zod, Vitest and ESLint. Stubbed all 13 required docs at the repo root. Added the GitHub Actions workflow for lint, typecheck and tests. Pushed to a public GitHub repo and got CI green on the latest commit. Deployed to Vercel at https://tokenwise-llm.vercel.app.

**Learned:** PowerShell blocks npm.ps1 on this machine, so npm and npx have to run as npm.cmd and npx.cmd. Also found that the default Next.js .gitignore contains .env*, which silently ignores .env.example too. Had to un-ignore that, because a missing .env.example is on the disqualification list. The first CI run went red on typecheck with TS2304: Cannot find name 'LayoutProps'. Next 16 generates route types into .next/types, which existed locally after a build but not on a clean CI checkout. Fixed by running next typegen before tsc --noEmit. My local check could never have caught it, only a clean checkout could. The deployed page also shipped with og:url set to http://localhost:3000, because NEXT_PUBLIC_APP_URL was never set at build time. Fixed by falling back to the VERCEL_PROJECT_PRODUCTION_URL that Vercel injects, so the metadata base cannot be wrong again.

**Stuck on:** Nothing blocking in the code. The three customer calls are still to book, and finding people who actually pay for LLM APIs took longer than expected.

**Tomorrow:** Verify prices on the official pages into PRICING_SOURCES.md, write the typed pricing data for six providers, and build the pure cost engine with at least five tests including a no-double-count proof.

## Day 2 — 2026-12-12

**Hours worked:** 4

**Shipped today:** Built the price table and the cost engine. 17 models across OpenAI, Anthropic, Google, Mistral, DeepSeek and Groq, each with input and output prices, cache read and write prices, a batch discount, a source URL and the date I checked it. Wrote PRICING_SOURCES.md and MODEL_TIERS.md from the same pass. The engine is pure TypeScript with no network and no AI: base model first (downgrade or routing, whichever saves more without breaking the quality gate), then caching, then batch on the waitable share, then the 20% Meterline discount. It returns a per-lever breakdown whose parts add up to the total by construction. 20 engine tests now, 22 with the Day 1 smoke tests. Also wrote the landing copy, the architecture note and first versions of GTM, unit economics and metrics, because the calendar only has four working days left.

**Learned:** Three things about the current market changed the design. Llama 3.1 8B and 3.3 70B on Groq now show Contact Sales, so the commonly cited Llama option has no public price and the open-weight slot went to GPT-OSS. DeepSeek lists two models, not three, so there is no true mid-tier to include. And Gemini 4 uses implicit caching only, so there is no separate write fee. Re-checking every rate against the provider pages caught that "no fee" is not "free": a cache miss is still billed at the input rate, and the data file had stored the write price as zero, which would have invented a saving on every Gemini line. The write price is now the input price, and a test rejects any caching model whose write price is zero. The bigger design lesson: a provider's flagship is not automatically a frontier model. Mistral Large 4 is the flagship and still priced at $0.70/$2.10, which is mid-tier money, so lineup position and quality tier had to become separate fields. Keeping them as one field would have let the engine downgrade a frontier line to a model that is not frontier. One correction came from reading the OpenAI page properly: batch and long-context rates are published as separate tabs, not missing. Batch is 50% and lands exactly on the discount the engine applies; long context is up to 2x and is deliberately not modelled, because a single cost line in this tool is not a 272K-token prompt. PRICING_SOURCES.md now records the long-context rows next to the standard ones instead of claiming they do not exist.

**Stuck on:** One of three conversations is done, with a founder who self-hosts most of his inference. Two to go. Nothing in the code is blocking.

**Tomorrow:** The multi-line workload form with validation and localStorage, the results page with the three honest states, and the lever contribution chart.

## Day 3 — 2026-12-13

**Hours worked:** 5

**Shipped today:** The multi-line workload form and the results page. The form has eight fields per line, a provider picker that narrows the model list, add and remove up to eight lines, validation with the message next to the field and the cursor moved to the first thing that needs fixing, and a draft saved to localStorage on every keystroke. The results page shows today's spend, the optimised spend and the annual saving, then one of three verdicts, five lever bars whose values add up to the total (downgrade, routing, caching, batch and the Meterline rate), a per-line card with the current model, the recommended change and a one-sentence reason, the three cheapest options that clear that line's quality bar with tier and trade-off, and a block listing every assumption. Verified in the browser at desktop width and at 375px, including the empty report and both low-savings states.

Then I had two outside reviews of the code done and fixed what they found. The real bug was that the plan and the top-three list were chosen by different cost functions: the plan used pre-caching cost and the list used post-caching cost, so in 31% of the 7,650 combinations I simulated the recommendation cost more than the first row of its own list. The plan is now picked by the same pricer the list uses, with a test over six tasks and three quality bars that the recommended model is the first row. Cache and batch are only multiplied where a provider documents that they stack, which is Anthropic only; everywhere else the engine takes the better of the two so one token cannot get both discounts. A price tie now keeps the model you already use instead of renaming it. When a model is dearer per token but wins after its cache price, the chart shows a negative model bar and a note instead of hiding it. Also fixed: a byte-order mark in two files, a merged JSDoc comment, the BUILD_LOG day headings and the PRICING_SOURCES format, which now gives every used model one line plus a caching line and a batch line, as the brief asks. The second review asked for two more things, which are in: the line now says when the model you start on does not meet the quality bar you picked, and ARCHITECTURE.md records that a dearer model can win after caching, so the negative model bar is a documented case rather than a surprise.

56 tests now, 32 of them on the engine. A mobile Lighthouse run on the deployed site scored 99 on the landing page, 97 on the form and 98 on the results page for performance, with 100 for accessibility and best practices on all three.

**Learned:** The build failed on the first version of the form because Next 16 prerenders client components and treats `crypto.randomUUID()` during that render as an unstable value. Generating the first line id on the server as a plain counter fixed the build, but the deeper issue was that the draft lives in localStorage and cannot be read during a prerender at all. The Next docs point at `use(browser())` inside a Suspense boundary, and that plus a lazy `useState` initializer is the one pattern that also satisfies the `react-hooks/set-state-in-effect` lint rule that rejects the usual load-in-a-useEffect approach. Two copy bugs came out of looking at real numbers instead of trusting the code. The top-three options were originally quoted before the Meterline discount, so the option marked "in your plan" showed $44 next to a plan row of $35; every option is now quoted after all four levers. And the honest-verdict switch put a $300/month workload that saved 98% into "already efficient" because the saving was under $50. Under-$50 and under-5% are different stories, so the page now separates "a real saving, too small to act on" from "already close to the floor". The chart was also wrong in a way only a mixed workload showed: the engine picks routing over downgrade per line, but the page drew both as one "model" bar, so the brief's routing contribution had nowhere to appear. The model saving is now split by the plan each line took, with a test that the two parts add up to the model total.

The review drove home a testing lesson: every test passed while the plan and the list disagreed, because each was only tested against its own rules. Simulating the whole space, rather than asserting on one happy case, is what found it. Two review claims did not survive checking: one example compared a tier 3 model against a tier 2 one and ignored the quality gate, and the plain-CSS chart is explicitly allowed by the brief. The heading claim was right, though; `git diff` showed a plain hyphen where the format wants an em dash, and the console had made it look correct.

**Stuck on:** Two customer conversations still to book before Tuesday. The price-drop form stores the address in the browser only for now; the lead table and the Resend wiring are tomorrow's work.

**Tomorrow:** The Gemini intake route with its schema, rate limit, daily cap and two tests on rejecting bad model output, then the Supabase project and saved reports. The email step and the share page after that.

## Day 4 — 2026-12-14

**Hours worked:** 3

**Shipped today:** The plain-English intake, end to end. A server route calls Gemini Flash-Lite with a JSON schema and a 600-token output cap, then Zod checks the answer against a stricter contract: one to eight lines, a model id that exists in the price table, integer token counts, percents from 0 to 100, and no extra keys. Fields the model reports as guessed are listed in an `inferred` array and shown as a "guessed" tag in the form, and the tag disappears when I edit that field. If the model fails, times out, returns JSON that fails validation, or the day's allowance is used up, the route returns one plain sentence and the manual form underneath is untouched, still holding the pasted text. The same screen is the review step: nothing is priced until the form is submitted, so the report always comes from numbers a person has seen.

Abuse protection before the call, in this order: an 8 KB body ceiling counted from the stream before parsing, 1,500 characters of description, key present, five reads an hour per IP keyed on the header Vercel sets itself, 1,000 calls a day, and a $2 budget checked against the worst case of the next call. Both the per-IP and daily counters live in Supabase, and the route fails closed: if the counter cannot answer, it does not spend. One gap is written down rather than hidden: the spend read and the spend write are separate statements, so a burst can overshoot a nearly full cap by about two tenths of a cent per concurrent call; the atomic reserve-and-settle is the next change, not a claim. At the caps, 1,000 calls of 1,500 characters and 600 output tokens is $1.61, which is under the $2 app cap and well under the $5 the brief sets, and that arithmetic is a test rather than a promise.

Also added the engine invariant run that yesterday's review asked for. 400 generated workloads run in CI from a fixed seed and assert what must hold for any input: levers sum to the total, the plan never costs more than today, caching and batch are never negative, and a single-model plan is the first row of its own list. The full grid runs on demand, 2,754 combinations, and prints exact counts instead of the one-off 31% figure nobody could re-run: 0 worse than today, 0 plan off its own first row, 0 sum drift, 0 negative caching or batch, and 30 negative model bars, all of them the documented cache-price case with a positive total. 96 tests now, 32 of them on the engine, 14 of them on the route.

**Learned:** The first live extraction read "200k support tickets" as a daily figure and multiplied by 30, turning a $40 line into a $1,200 one. The prompt had said how to convert a daily rate, and the model applied that rule to a monthly count because the job was described as nightly. Telling it what a bare count means, and that a stated total beats a derived rate, fixed it on the same paragraph. The general lesson is that a prompt rule about one case is not a rule about the other: the model will reuse whatever arithmetic it has.

Two Next 16 details cost time. A route segment `runtime = "nodejs"` export is rejected outright when Cache Components is on, so the route has no runtime pin at all, and `maxDuration` is allowed. And a stale dev server from the day before was still holding port 3000 with the environment it had loaded at startup, which made a working key look broken until I killed it.

The rest of the afternoon went into the Supabase and Vercel setup, and one real mistake came out of it. The project URL had been pasted as `https:https://...`, so the route reached Gemini fine and then reported "the reader cannot start safely" because the counter call failed. The 503 message deliberately hides which check failed, which is right for a visitor and unhelpful for me, and the type of the Vercel variable was never the problem: a sensitive variable is still readable at runtime. Confirming the unguessable part was the cheap lesson; checking an env var's value before its settings would have saved twenty minutes.

**Stuck on:** One customer conversation still to hold, the third. Nothing in the code. The route now has fourteen HTTP-level tests with the model and the counters mocked, so the order of the checks is covered; the real Supabase round trip is still checked by hand, including the sixth request being refused and the production report rendering $28 to $11 from an extracted line.

**Tomorrow:** Save reports in Supabase with an unguessable id and no email in the public row, capture leads separately, send the report link with Resend, build the share page and its OG image, and wire the price-drop signup to the same table.

## Assumptions

- Meterline's committed-use discount is a flat 20% off list price, applied last.
- Routing split is 70% of easy requests to the small model and 30% staying on the current model.
- All prices are in US dollars.
- A month is 30 days.
- One token estimate is used across all providers.
- The cache hit rate is 90% of the repeated prefix. The other 10% is billed as a cache write.
- Lever savings are exact differences between stages, with no safety margin added.
- Quality tiers are global capability bands, not a provider's internal ranking. A flagship can be Tier 2.
- A provider with no published cache or batch price gets zero saving from that lever, never an assumed discount.
