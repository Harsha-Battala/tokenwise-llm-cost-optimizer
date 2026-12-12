# Tests

Every automated test lives next to the code it covers. This file lists what each one proves, so a reviewer can check the claim without reading the whole suite.

Run everything with `npm test`. Run one file with `npm test -- src/lib/__tests__/engine.test.ts`.

## Current suite

20 engine tests and 2 smoke tests.

| File | Test | What it proves |
| --- | --- | --- |
| `src/lib/__tests__/smoke.test.ts` | validates a well-formed workload line | Vitest, TypeScript and Zod work end to end |
| `src/lib/__tests__/smoke.test.ts` | rejects a negative request count | Zod rejects bad input |
| `src/lib/__tests__/engine.test.ts` | current cost is correct | 1,000 requests at 1,000 input and 500 output on GPT-6.2 Sol cost exactly $7 |
| `src/lib/__tests__/engine.test.ts` | zero requests | Empty input returns zero, not NaN |
| `src/lib/__tests__/engine.test.ts` | downgrade picks the cheapest suitable model | No tier 1 or tier 2 model is cheaper than the chosen one for that token mix |
| `src/lib/__tests__/engine.test.ts` | routing wins when it saves more | A frontier line keeps Astra for 30% of traffic and sends 70% to a small model |
| `src/lib/__tests__/engine.test.ts` | already efficient | A line already on the cheapest suitable model reports zero model saving |
| `src/lib/__tests__/engine.test.ts` | caching uses the real cache price | 1M input tokens on Sonnet 5.5 costs $2 uncached and $0.34 cached at a 90% hit rate |
| `src/lib/__tests__/engine.test.ts` | no repeated prefix | Caching saves nothing when the prefix share is zero |
| `src/lib/__tests__/engine.test.ts` | provider without caching | A Groq model costs the same with and without the caching flag |
| `src/lib/__tests__/engine.test.ts` | batch only on the waitable share | 40% batchable spend gets the 50% discount, not the whole line |
| `src/lib/__tests__/engine.test.ts` | provider without batch | DeepSeek costs the same with and without the batch flag |
| `src/lib/__tests__/engine.test.ts` | 100% batchable | The full 50% discount applies when every request can wait |
| `src/lib/__tests__/engine.test.ts` | no double counting | Per lever savings sum to the total on every line and in the totals |
| `src/lib/__tests__/engine.test.ts` | no negative levers | Every lever is zero or positive on a mixed workload |
| `src/lib/__tests__/engine.test.ts` | Meterline discount is last | The discount is exactly 20% of the post-batch spend |
| `src/lib/__tests__/engine.test.ts` | small savings are called efficient | Under $50 or under 5% of spend gets the honest state |
| `src/lib/__tests__/engine.test.ts` | normal and high states | The normal view and the Meterline call-to-action split at $1,000 |
| `src/lib/__tests__/engine.test.ts` | six providers, three lineups | The price list covers OpenAI, Anthropic, Google, Mistral, DeepSeek and Groq |
| `src/lib/__tests__/engine.test.ts` | every model has a source | Each entry carries an https source URL, a checked date and positive prices |
| `src/lib/__tests__/engine.test.ts` | cache writes are never free | Every caching model has a positive write price, and a read costs less than a write and less than plain input |
| `src/lib/__tests__/engine.test.ts` | lookup by id | Unknown model ids return undefined instead of throwing inside the data layer |

## The double-count test

This is the test that matters most, so it is worth spelling out.

The engine prices the same workload four times, once per stage: today's setup, after the model change, after caching, and after batch. Each lever's saving is the difference between two consecutive stages. The Meterline discount is the last difference. Because the stages are a chain, the four differences always add up to the gap between the first stage and the last, and the test asserts exactly that with a tolerance of 1e-10. A dollar cannot appear in two levers, because no stage is ever priced twice.

The test also asserts that total savings never exceed the current bill and that every lever is non-negative, which catches a lever that accidentally increases cost.
