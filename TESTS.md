# Tests

Every automated test lives next to the code it covers. This file lists what each one proves, so a reviewer can check the claim without reading the whole suite.

Run everything with `npm test`. Run one file with `npm test -- src/lib/__tests__/engine.test.ts`.

## Current suite

56 tests across five files: 32 engine, 11 schema, 7 storage, 4 formatting, 2 smoke.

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
| `format.test.ts` | cents below ten dollars | Small amounts keep two decimals and large ones drop to whole dollars |
| `format.test.ts` | broken numbers | NaN and Infinity render as $0 |
| `format.test.ts` | share of a total | A zero total returns 0% instead of NaN |
| `format.test.ts` | grouped counts | Request counts get thousands separators |

## The double-count test

This is the test that matters most, so it is worth spelling out.

The engine prices the same workload four times, once per stage: today's setup, after the model change, after caching, and after batch. Each lever's saving is the difference between two consecutive stages. The Meterline discount is the last difference. Because the stages are a chain, the four differences always add up to the gap between the first stage and the last, and the test asserts exactly that with a tolerance of 1e-10. A dollar cannot appear in two levers, because no stage is ever priced twice.

The test also asserts that total savings never exceed the current bill and that every lever is zero or positive on that mixed workload. A negative bar is still possible in one honest case: a model that costs more per token at list price but wins after its cache price is counted. When that happens the report says so in a note and the bar goes below zero, because hiding it would break the sum. The double-count test runs on a workload where that case does not occur; a separate test covers it and checks the sum there too.

## What is not covered yet

There are no component tests. The form and the report are checked by hand in the browser, including the 375px layout, and the pure logic underneath them is tested directly. Browser-level tests are worth adding after the intake route lands, when there is a server path that can fail as well.
