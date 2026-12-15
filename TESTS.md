# Tests

Every automated test lives next to the code it covers. This file lists what each one proves, so a reviewer can check the claim without reading the whole suite.

Run everything with `npm test`. Run one file with `npm test -- src/lib/__tests__/engine.test.ts`.

## Current suite

131 tests across fourteen files: 32 engine, 14 intake, 14 intake route, 8 report route, 11 lead route, 8 reports, 4 leads, 4 mail, 7 limits, 3 invariant, 11 schema, 9 storage, 4 formatting, 2 smoke.

One of the invariant tests is skipped by default because it walks 2,754 combinations. Run it with `$env:SWEEP="full"; npm test -- src/lib/__tests__/invariants.test.ts` (PowerShell) or `SWEEP=full npm test -- src/lib/__tests__/invariants.test.ts`.

| File | Test | What it proves |
| --- | --- | --- |
| `smoke.test.ts` | validates a well-formed workload line | Vitest, TypeScript and Zod work end to end |
| `smoke.test.ts` | rejects a negative request count | Zod rejects bad input |
| `engine.test.ts` | current cost is correct | 1,000 requests at 1,000 input and 500 output on GPT-6.2 Sol cost exactly $7 |
| `engine.test.ts` | zero requests | Empty input returns zero, not NaN |
| `engine.test.ts` | downgrade picks the cheapest suitable model | No tier 1 or tier 2 model is cheaper than the chosen one for that token mix |
| `engine.test.ts` | routing wins when it saves more | A frontier line keeps Astra for 30% of traffic and sends 70% to a small model |
| `engine.test.ts` | already efficient | A line already on the cheapest suitable model reports zero model saving |
| `engine.test.ts` | caching uses the real cache price | 1M input tokens on Sonnet 5.5 costs $2 uncached and $0.34 cached at a 90% hit rate |
| `engine.test.ts` | no repeated prefix | Caching saves nothing when the prefix share is zero |
| `engine.test.ts` | provider without caching | A Groq model costs the same with and without the caching flag |
| `engine.test.ts` | batch only on the waitable share | 40% batchable spend gets the 50% discount, not the whole line |
| `engine.test.ts` | provider without batch | DeepSeek costs the same with and without the batch flag |
| `engine.test.ts` | 100% batchable | The full 50% discount applies when every request can wait |
| `engine.test.ts` | no double counting | Per lever savings sum to the total on every line and in the totals |
| `engine.test.ts` | no negative levers | Every lever is zero or positive on a mixed workload |
| `engine.test.ts` | Meterline discount is last | The discount is exactly 20% of the post-batch spend |
| `engine.test.ts` | small savings are called efficient | Under $50 or under 5% of spend gets the honest state |
| `engine.test.ts` | normal and high states | The normal view and the Meterline call-to-action split at $1,000 |
| `engine.test.ts` | six providers, three lineups | The price list covers OpenAI, Anthropic, Google, Mistral, DeepSeek and Groq |
| `engine.test.ts` | every model has a source | Each entry carries an https source URL, a checked date and positive prices |
| `engine.test.ts` | cache writes are never free | Every caching model has a positive write price, and a read costs less than a write and less than plain input |
| `engine.test.ts` | lookup by id | Unknown model ids return undefined instead of throwing inside the data layer |
| `engine.test.ts` | top three options, cheapest first | The list is three models long and the monthly costs are in ascending order |
| `engine.test.ts` | frontier lines only see tier 1 | A frontier requirement never offers a cheaper tier just because it costs less |
| `engine.test.ts` | options are quoted on the plan's terms | Every option price equals its best allowed caching and batch combination minus the Meterline rate |
| `engine.test.ts` | the order is stable | Two runs over the same line return the same list, so a report does not shuffle |
| `engine.test.ts` | the model saving splits by plan | A routed line's saving lands in routing, a downgraded line's in downgrade, and the two add up to the model total |
| `engine.test.ts` | no routing when nothing is routed | A workload with no split reports routing as zero, not as a rounding crumb |
| `engine.test.ts` | the plan is never dearer than its own list | Across six tasks, three quality bars and three prefix shares, the recommended model is the first row of its own top three |
| `engine.test.ts` | a tie keeps the current model | Luna and Haiku 5.5 cost the same on this mix, and neither user is moved to the other for no saving |
| `engine.test.ts` | no stacking where the provider is silent | A non-Anthropic line never books a caching saving and a batch saving on the same tokens |
| `engine.test.ts` | stacking where it is documented | An Anthropic line with a full repeated prefix and full batchable share books both levers |
| `engine.test.ts` | a current model below the bar is flagged | A frontier line on Ministral is kept to avoid a much larger bill, with a note that it does not meet the requirement |
| `engine.test.ts` | a dearer model can win after caching | The model bar goes negative and the notes explain why, while the lever sum stays exact |
| `invariants.test.ts` | 400 generated workloads | Over a fixed seed: levers sum to the total, the plan never costs more than today, caching and batch are never negative, and a single-model plan is the first row of its own list |
| `invariants.test.ts` | the same seed gives the same report | Two runs over the same generated line produce the same cost and model, so a failure can be reproduced |
| `invariants.test.ts` | the full grid (skipped by default) | 2,754 combinations report exact counts instead of a percentage |
| `reports.test.ts` | a report id is 22 URL-safe characters | 128 bits fit in 22 base64url characters, and the pattern accepts only that shape |
| `reports.test.ts` | 500 ids are all different | The random source does not repeat across a realistic day of saves |
| `reports.test.ts` | a stored payload is checked on read | An unknown version, an empty line list or an invented model id is refused |
| `report-route.test.ts` | a valid workload is saved | 200 with the id, and the save is called once |
| `report-route.test.ts` | a bad body, malformed JSON or 20 KB | 400 or 413 before the counter or the store is touched |
| `report-route.test.ts` | hourly and daily caps | 429 without a save on either counter |
| `lead-route.test.ts` | a price alert | The address is lower-cased, stored with no report, and a confirmation is sent |
| `lead-route.test.ts` | a report request | The send contains the link to `/r/<id>` |
| `lead-route.test.ts` | a report that no longer exists | 400, not a silent success |
| `lead-route.test.ts` | a failed send | 502 with `saved: true`, so the address is not lost |
| `leads.test.ts` | email normalisation | Trims, lower-cases, and refuses shapes that are not addresses |
| `mail.test.ts` | both bodies | The report mail carries the link and nothing else; the alert mail has no link |
| `intake.test.ts` | valid model output is accepted | A two-line extraction becomes draft lines, numbers become strings for the form, and the guessed field is kept |
| `intake.test.ts` | invalid model output is rejected | An invented model id, a percent above 100, fractional requests, tokens sent as a string and an extra key each fail, and the model id check is named in the message |
| `intake.test.ts` | the reader's JSON survives a code fence | A fenced answer is parsed rather than thrown away |
| `intake.test.ts` | the caps cannot exceed $5 a day | Worst-case spend at 1,000 calls of 1,500 characters and 600 output tokens is $1.61, and the env value is clamped at 5 |
| `intake.test.ts` | the ceiling holds even if every character is a token | The pessimistic 1,500-input-token case still lands under the $2 app cap and the $5 limit |
| `intake.test.ts` | the body cap leaves room for the longest description | 8 KB is more than four bytes for every one of the 1,500 characters |
| `intake-route.test.ts` | valid output returns lines and records the cost | 200 with the extracted line, and one usage write with a positive amount |
| `intake-route.test.ts` | invalid output is refused but still recorded | 502 `invalid-output`, and the spend is written because the tokens were already used |
| `intake-route.test.ts` | over-long text | 413 before the counter or the model is touched |
| `intake-route.test.ts` | an oversized body with a content-length | 413 `too-large` before any parsing, counter or model call |
| `intake-route.test.ts` | an oversized body with no content-length | The stream is counted, so the missing header does not get past the cap |
| `intake-route.test.ts` | malformed JSON | 400 `empty`, not a crash |
| `intake-route.test.ts` | the platform IP header on Vercel | A forged `x-forwarded-for` cannot change the rate-limit key |
| `intake-route.test.ts` | a forwarded-for on Vercel with no platform header | The caller's value is ignored and the key is `unknown`, not spoofable |
| `intake-route.test.ts` | empty text | 400 and no model call |
| `intake-route.test.ts` | the sixth read in an hour | 429 `rate-limited` and no model call |
| `intake-route.test.ts` | the budget is spent | 429 `cap-reached` and no model call |
| `intake-route.test.ts` | the reader is switched off | 503 `disabled` without touching the counters |
| `intake-route.test.ts` | the counters are not configured | 503 `unavailable` and no model call |
| `intake-route.test.ts` | the counter throws | 503 `unavailable` and no model call |
| `limits.test.ts` | the budget blocks before the crossing call | A day at $1.99 of a $2 cap refuses the call rather than spending past it |
| `limits.test.ts` | the call count is its own ceiling | 1,000 calls stop the day even with money left |
| `limits.test.ts` | UTC day and hour keys | The reset is midnight UTC, not local midnight, and the hour window is floored |
| `limits.test.ts` | every failure has a next step | Each code returns a status and a sentence that points at the manual form |
| `schema.test.ts` | coercion and a valid line | String inputs from the form become numbers, and the default model survives |
| `schema.test.ts` | a line needs a name | Whitespace does not count as a label |
| `schema.test.ts` | zero requests rejected | An empty workload cannot be priced as zero |
| `schema.test.ts` | shares stop at 100 | A repeated prefix above 100% is an error |
| `schema.test.ts` | unknown model rejected | A model id that is not in the price table cannot slip through |
| `schema.test.ts` | at least one line | An empty line list is an error |
| `schema.test.ts` | line limit | The ninth line is rejected with a readable message |
| `schema.test.ts` | percent becomes a share | 25 and 40 in the form reach the engine as 0.25 and 0.4 |
| `schema.test.ts` | a new line validates | The defaults a new line starts with are valid once it is named |
| `schema.test.ts` | one line to begin with | The form never starts empty |
| `schema.test.ts` | task list stays in sync | The form's task options and the engine's task types cannot drift apart |
| `storage.test.ts` | versioned storage key | An old draft under another key cannot be read as this one |
| `storage.test.ts` | no draft | A missing or empty value returns null |
| `storage.test.ts` | corrupt json | Broken storage returns null instead of throwing |
| `storage.test.ts` | version mismatch | A draft from another version is ignored |
| `storage.test.ts` | no usable line | A line that fails the shape check is dropped |
| `storage.test.ts` | half-filled draft survives | A reload does not lose typing in a field that is still empty |
| `storage.test.ts` | extra lines are dropped | A draft with too many lines keeps the first eight instead of failing |
| `storage.test.ts` | a bad guessed-tag list keeps the line | A tag field that is not an array loses its tags, not the whole line |
| `storage.test.ts` | only string tags survive | Numbers and nulls are dropped from `inferred` and the real tags stay |
| `format.test.ts` | cents below ten dollars | Small amounts keep two decimals and large ones drop to whole dollars |
| `format.test.ts` | broken numbers | NaN and Infinity render as $0 |
| `format.test.ts` | share of a total | A zero total returns 0% instead of NaN |
| `format.test.ts` | grouped counts | Request counts get thousands separators |

## The double-count test

This is the test that matters most, so it is worth spelling out.

The engine prices the same workload four times, once per stage: today's setup, after the model change, after caching, and after batch. Each lever's saving is the difference between two consecutive stages. The Meterline discount is the last difference. Because the stages are a chain, the four differences always add up to the gap between the first stage and the last, and the test asserts exactly that with a tolerance of 1e-10. A dollar cannot appear in two levers, because no stage is ever priced twice.

The test also asserts that total savings never exceed the current bill and that every lever is zero or positive on that mixed workload. A negative bar is still possible in one honest case: a model that costs more per token at list price but wins after its cache price is counted. When that happens the report says so in a note and the bar goes below zero, because hiding it would break the sum. The double-count test runs on a workload where that case does not occur; a separate test covers it and checks the sum there too.

## The generated sweep

`invariants.test.ts` runs the same rules two ways. The default run generates 400 workloads from a fixed seed, so the shapes are varied but the run is reproducible and fast enough for every push. The skipped run walks the whole grid: six tasks, three quality bars, 17 models, three prefix shares and three batch shares, which is 2,754 combinations.

The grid was run on 2026-12-14 and printed:

```
{"combos":2754,"worseThanToday":0,"planOffFirstOption":0,"sumDrift":0,"negativeBatchOrCache":0,"negativeModel":30}
```

Zero cases where the plan cost more than today, zero where a single-model plan was not the first row of its own list, zero sum drift and zero negative caching or batch bars. The 30 negative model bars are the documented case where a cache price makes a dearer model cheaper overall; every one of them still has a positive total and the note that explains it.

The 31% figure from Day 3 came from a one-off script that is not in the repository, so it cannot be re-run. This test replaces it: the command is in the header, the dimensions are in the code, and the numbers above are what it printed.

## What is not covered yet

The intake route is tested at its HTTP surface with the model call and both counters mocked, so the order of the checks is proven while the real Supabase round trip is not. That part was exercised by hand against the live store: fifteen paid extractions, a sixth request refused by the per-IP limit, and rows appearing in `llm_usage` and `rate_limits`.

The save and lead routes are tested the same way, with the store, the counters and the send mocked. The real round trip was checked by hand on 2026-12-15: a saved report opened from its link with the same numbers, an unknown id rendering the not-found page, the Open Graph image rendering as PNG, a lead row landing in the table, and Resend refusing an address it had not verified. The send to a real inbox is checked separately on the deployment.

There are no component tests. The form and the report are checked by hand in the browser, including the 375px layout, and the pure logic underneath them is tested directly.
