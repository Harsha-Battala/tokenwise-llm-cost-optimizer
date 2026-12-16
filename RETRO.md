# Retrospective

## 1. The hardest bug, and how I found it

The hardest bug did not crash anything. The recommended plan and the top-three list under it were chosen by two different cost functions: the plan used cost before caching, and the list used cost after caching and batch. Every test passed because each side was tested against its own rule. I found it only when I stopped trusting the green suite and ran a simulation across the input space. In 31% of the 7,650 combinations I tried, the recommendation cost more than the first row of its own list.

That was the bug that mattered most because the whole product rests on one number being the same number everywhere. I put the plan and the options on the same pricer, then added an invariant over generated workloads so the disagreement cannot come back quietly. The full-grid run on 2026-12-14 walked 2,754 combinations and printed zero plans worse than today, zero plans off the first row of their own list and zero sum drift between the levers and the total.

Two smaller bugs from the same week had the same lesson: check against the real thing, not the fixture. Gemini cache writes had been stored as a zero price, which would have invented a saving on every Gemini line; re-reading the provider page caught that a cache miss is still billed at the input rate, so the write price is now the input price and a test rejects any caching model whose write price is zero. A live intake test read "200k support tickets" as a daily figure and multiplied it by 30, turning a $40 line into a $1,200 one. Neither showed up until I compared real output with the source or the bill it was supposed to describe.

## 2. A decision I reversed, and what changed my mind

I originally treated any workload saving under $50 a month as "already efficient". Then I priced a $300 a month workload that saved 98% and the page called it already efficient because the dollar saving was under $50. The rule matched my threshold and gave the reader the wrong story. I split it: under $50 and under 5% are different cases. A small dollar saving with a large percentage now gets its own "real saving, too small to act on" state, and "already efficient" means the bill is close to the floor.

I also reversed the price-alert copy. It used to hint that the alert knew which workload someone had priced. There is no scheduled job watching prices yet, so the confirmation now says only that one email will arrive if a model they could use gets cheaper. The docs say the alert email is still sent by hand.

## 3. How the intake prompt evolved

The first prompt asked Gemini to turn a paragraph into the same fields as the manual form. On a real paragraph it did something reasonable-looking and wrong: because the job was described as nightly, it treated "200k support tickets" as a daily count and multiplied by 30. The prompt already had a rule for converting daily rates, and the model reused that arithmetic on a monthly total. I changed the prompt to say what a bare count means unless the text says per day, and that a stated total always wins over a derived rate. The same paragraph then priced correctly.

The contract around the prompt tightened with it. The model returns JSON against a schema with a 600-token output limit and a 1,500 character input limit. Zod then checks the result: one to eight lines, model ids that exist in the price table, integer counts, percentages from 0 to 100 and no extra keys. Fields the model guessed from context are listed in an `inferred` array and marked as guessed in the form, and the tag clears when that field is edited. Nothing is priced until the person submits the form, and if the model fails or the daily cap is reached the manual form is still there with the pasted text intact.

## 4. How I used AI coding tools

I used an AI coding agent for most of the typing and scaffolding: the Next.js app, the engine, routes, tests and docs. I also had two outside AI reviews of the code on Day 3. I did not let the tools set facts or make product calls for me. Every rate and tier placement was checked against the provider's official page and recorded with the URL and the date. That pass caught models that had moved to Contact Sales, a provider down to two listed models, Gemini's implicit caching and a flagship priced like mid-tier. Two review suggestions I rejected after checking them: one compared a Tier 3 model with a Tier 2 one and ignored the quality gate, and another objected to a plain-CSS chart the brief allowed.

Verification stayed mine: running lint, typecheck, tests and the production build, watching CI catch a type error that only appeared on a clean checkout, checking the deployed routes, real Supabase rows and real Resend sends, refusing the sixth request by hand and checking Lighthouse on a phone profile. I did not let AI invent prices, customer quotes, hours, Lighthouse scores or promises about an alert job that does not run. Secrets and recordings stayed out of the repo, and recordings and chat exports stayed private. Next time I would run the generated invariant sweep before the review, not after.

## 5. Self-rating

- Discipline: 4/5. Shipped and logged all six days and kept the live site and CI current, though I left the demo edit and the retrospective later than I planned.
- Code quality: 4/5. The engine is pure, the plan and options share one pricer, and 131 tests cover the rules, including generated workloads. The spend cap is still read-then-write, and there are no component tests; both are written down rather than hidden.
- Design sense: 4/5. The form and report are plain and readable on a phone, with mobile Lighthouse at 98–99 performance and 100 accessibility and best practices on the main pages. The share page scores 63 on SEO on purpose because it is `noindex`.
- Problem solving: 5/5. The plan/list mismatch, the misread ticket count, the zero cache-write price and the Resend sender restriction were all found by checking the actual output against the real world, and each one ended with a test or a doc that keeps the reason visible.
- Product thinking: 4/5. The manual form works without AI, the AI only fills fields, the verdicts are honest about small savings, and three real customer conversations changed the scope and copy. The alert is still manual, and the price table is static until someone checks it again.
