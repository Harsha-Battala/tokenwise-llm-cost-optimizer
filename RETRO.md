# Retrospective

## 1. The hardest bug, and how I found it

The worst bug was the plan and the top-three list disagreeing. The plan was picked using cost before caching; the list was priced after caching and batch. Both sides had their own tests, so the suite stayed green. I only found it when I ran a simulation over the input space: in 31% of the 7,650 combinations, the recommended model cost more than the first option under it.

That broke the main promise of the tool, so I moved both the plan and the options onto one pricer. I also added a sweep over generated workloads. The full-grid run on 2026-12-14 covered 2,754 combinations and reported zero plans worse than today, zero plans that were not first in their own list, and zero drift between the levers and the total.

Two other bugs from the week were smaller but came from the same gap between tests and reality. Gemini cache writes were stored as $0, which would have shown a fake saving on every Gemini line; the provider page says a miss is billed at the input rate. And the live intake read "200k support tickets" as a daily number and multiplied by 30, turning a $40 line into $1,200. Neither showed up until I checked the actual output against the source page or the paragraph.

## 2. A decision I reversed, and what changed my mind

I first treated any workload saving under $50 a month as "already efficient". It felt like the honest line for a tool that should not push a team to change models for pocket change. Then I tried a $300 workload that saved 98% of its bill, and the page called it already efficient because the dollar saving was under $50. That was clearly wrong to a reader: the percentage was large, just against a small bill. I split the rule into two checks. Under 5% of spend, or under $1 a month, is close to the floor. Under $50 but a big share of the bill now shows "A real saving, too small to act on", with the percentage shown next to the dollar figure. "Already efficient" is reserved for a bill that is actually near its floor.

I reversed the price-alert copy for the same reason: the old wording implied the alert knew which workload you had priced, when no scheduled job watches prices yet. The confirmation now only says one email will arrive if a model you use gets cheaper, and the docs say the alert email is still written and sent by hand.

## 3. How the intake prompt evolved

The first prompt asked Gemini to turn a paragraph into the same fields as the manual form. On a real paragraph it got one number wrong: because the job was described as nightly, it took "200k support tickets" as a daily count and multiplied by 30. The prompt already had a rule for daily rates; the model applied it to a monthly total. I rewrote the rule to say what a bare count means unless the text says per day, and that a stated total always beats a derived rate. The same paragraph then came back correctly.

I also tightened the schema around the prompt: 1,500 character input, 600 output tokens, and Zod checks for one to eight lines, known model IDs, integer counts, percentages from 0 to 100, and no extra keys. Any field the model guessed is listed in `inferred` and tagged as guessed in the form, and the tag disappears when it is edited. Nothing is priced until the form is submitted. If the call fails or hits the daily cap, the manual form is still there with the pasted text.

## 4. How I used AI coding tools

I used the OpenCode coding agent for most of the typing: the Next.js app, engine, routes, tests and docs. I also got two outside AI code reviews on Day 3. I kept the facts and product decisions myself. Every price and tier placement was checked against the provider's page, with the URL and checked date recorded. That pass caught models moved to Contact Sales, a provider with only two models left, Gemini's implicit caching and a flagship priced like mid-tier. I rejected two review comments after checking them: one compared Tier 3 to Tier 2 while ignoring the quality gate, and one objected to a plain-CSS chart the brief allowed.

I ran the checks myself: lint, typecheck, tests and build; I watched CI catch a type error that only showed up on a clean checkout; I checked the deployed routes, real Supabase rows and Resend sends, refused the sixth intake request by hand, and ran Lighthouse on a mobile profile. I did not let AI make up prices, customer quotes, hours, Lighthouse scores or an alert job that does not exist. Secrets and recordings stayed out of the repo, and recordings and chat exports stayed private. Next time I would run the grid sweep before the code review, not after.

## 5. Self-rating

- Discipline: 4/5. I shipped and logged all six days with the live site and CI current, though the demo edit and retrospective landed later than I wanted.
- Code quality: 4/5. The engine is pure, one pricer drives both the plan and its options, and 131 tests cover the rules including generated workloads, but the spend check is still read-then-write and there are no component tests, both written down.
- Design sense: 4/5. The form and report read well on a phone, with mobile Lighthouse at 98–99 for performance and 100 for accessibility and best practices on the main pages while the share page's SEO score of 63 is deliberate because it is `noindex`.
- Problem solving: 5/5. I found the plan/list mismatch, misread ticket count, zero cache-write price and Resend sender limit by checking output against the real page, paragraph or inbox, and each one is now covered by a test or a doc.
- Product thinking: 4/5. The manual form works without AI, the AI only fills fields, the verdicts are honest about small savings, and the three customer conversations changed the scope and copy, though the alert is still manual and the price table is checked by hand.
