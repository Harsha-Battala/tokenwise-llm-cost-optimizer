# Tests

Grows as I write the engine. Every automated test goes here with its file name, what it covers, and how to run it.

Minimum for submission: 8 tests. At least 5 on the cost engine, including one that proves levers are not double-counted. At least 2 on validating LLM output.

Run all of them with `npm test`.

| File | Covers |
| --- | --- |
| `src/lib/__tests__/smoke.test.ts` | Day 1 smoke test. Checks that Vitest runs and Zod parses and rejects input. |
