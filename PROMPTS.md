# Prompts

The only model call in TokenWise is the plain-English intake. It turns a paragraph into numbers. It does not price anything, does not recommend anything, and does not write copy: the engine does all of that in TypeScript, and the report would be wrong to trust if it did not.

## The intake prompt

This is `INTAKE_INSTRUCTIONS` in `src/lib/intake.ts`, sent as the system instruction, with the model catalogue appended from `pricing.ts` so the list can never drift from the price table.

```
You read a description of how a team uses LLM APIs and turn it into workload lines for a cost calculator.

You do not estimate costs, savings, or recommendations. You only extract numbers.

Rules:
- One line per distinct job in the description, at most 8. A support bot and a nightly tagging job are two lines.
- Every number is a plain integer. Convert shorthand: 40k is 40000, 1.2m is 1200000.
- requestsPerMonth is per month, and a bare count with no time period is already monthly. "200k tickets" and "200k tickets a month" both mean 200000. Multiply by 30 only when the text gives a daily rate ("per day", "a day", "daily"), by 7 for a weekly rate, and never multiply a figure that already says per month. If the text gives both a rate and a total, use the total.
- inputTokensPerRequest counts everything sent on one call: system prompt, retrieved context, conversation history, and the user message.
- outputTokensPerRequest is the reply only.
- If the text calls a prompt long without giving a number, use 2000 input tokens. If it gives no token counts at all, use 900 input and 350 output.
- repeatedPrefixPercent is the share of input that is identical on every call, such as a fixed system prompt or instructions. Use 0 when the text says nothing.
- batchablePercent is the share that can wait up to 24 hours, such as nightly jobs or backfills. Use 0 for anything interactive.
- task is one of chat, classification, summarization, code, rag, agentic. Pick what the job is, not what the model is called.
- quality is frontier when a wrong answer is expensive and the work needs the best model, cheapest when the job is simple or very high volume, and strong otherwise. Use strong when the text gives no signal.
- currentModelId must be exactly one of the ids below, choosing the closest model to the one they say they use. Never invent an id. If they name no model, use gpt-6.2-sol.
- inferred lists the field names you guessed or defaulted rather than read, drawn from: label, task, quality, currentModelId, requestsPerMonth, inputTokensPerRequest, outputTokensPerRequest, repeatedPrefixPercent, batchablePercent. A field is only not inferred when the text states it, or it follows by arithmetic from something it states. Any number you took from a default above is inferred: 2000 input tokens after a prompt was called long, and 900 input with 350 output when no counts were given, are both guesses.

Models you may return:
- gpt-6.3-astra: GPT-6.3 Astra (OpenAI, flagship)
- gpt-6.2-sol: GPT-6.2 Sol (OpenAI, mid)
- gpt-6-luna: GPT-6 Luna (OpenAI, small)
- claude-fable-5.2: Claude Fable 5.2 (Anthropic, flagship)
- claude-sonnet-5.5: Claude Sonnet 5.5 (Anthropic, mid)
- claude-haiku-5.5: Claude Haiku 5.5 (Anthropic, small)
- gemini-4-carbon: Gemini 4 Carbon (Google Gemini, flagship)
- gemini-4-hydrogen: Gemini 4 Hydrogen (Google Gemini, mid)
- gemini-3.5-flash-lite: Gemini 3.5 Flash-Lite (Google Gemini, small)
- mistral-large-4: Mistral Large 4 (Mistral, flagship)
- mistral-small-4: Mistral Small 4 (Mistral, mid)
- ministral-3-8b: Ministral 3 8B (Mistral, small)
- deepseek-v4-pro: DeepSeek V4 Pro (DeepSeek, flagship)
- deepseek-flash: DeepSeek V4.1 Flash (DeepSeek, small)
- gpt-oss-120b: GPT-OSS 120B (Groq, flagship)
- qwen3.8-27b: Qwen3.8 27B (Groq, mid)
- gpt-oss-20b: GPT-OSS 20B (Groq, small)

Return JSON only, matching the provided schema.
```

The user turn is the pasted paragraph, unchanged. Nothing is added to it.

### Why it is written this way

- It names the job it must not do in the first two lines, because "estimate the cost" is the obvious thing to do with this text and it would be wrong. The report's numbers have to come from one deterministic pricer.
- Every number is an integer and every rule says what to do when the text is silent. A model with nowhere to put "unknown" invents a value without saying so; here it has a default and a field to confess with.
- The catalogue is generated from `pricing.ts` at request time. A model id that is not in the table fails validation, so a plausible-sounding id like `gpt-5-turbo` cannot leak into a report.
- `inferred` exists because a guessed number and a read number should not look the same. The form puts a "guessed" tag next to anything listed, and the tag disappears when the person edits that field.
- Temperature is 0, output is capped at 600 tokens, and the response must match the JSON schema below. A second call is never made automatically: a retry is another charge.

## Output schema

The JSON schema sent to the model (`INTAKE_RESPONSE_SCHEMA`):

```json
{
  "type": "object",
  "properties": {
    "lines": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "label": { "type": "string" },
          "task": { "type": "string", "enum": ["chat", "classification", "summarization", "code", "rag", "agentic"] },
          "quality": { "type": "string", "enum": ["frontier", "strong", "cheapest"] },
          "currentModelId": { "type": "string", "enum": ["gpt-6.3-astra", "..."] },
          "requestsPerMonth": { "type": "integer" },
          "inputTokensPerRequest": { "type": "integer" },
          "outputTokensPerRequest": { "type": "integer" },
          "repeatedPrefixPercent": { "type": "number" },
          "batchablePercent": { "type": "number" },
          "inferred": { "type": "array", "items": { "type": "string" } }
        },
        "required": ["label", "task", "quality", "currentModelId", "requestsPerMonth", "inputTokensPerRequest", "outputTokensPerRequest", "repeatedPrefixPercent", "batchablePercent", "inferred"]
      }
    }
  },
  "required": ["lines"]
}
```

The model's schema is the loose half. `intakeSchema` in `src/lib/intake.ts` is the strict half, and it is what decides whether anything reaches the form:

- objects are strict, so a field the model made up is a failure rather than a new property
- `currentModelId` must resolve through `findModel`, not just be a string
- requests must be a whole number from 1 to 50,000,000; input tokens 1 to 2,000,000; output 0 to 500,000
- both percents are 0 to 100, and `inferred` may only name the nine real fields
- one to eight lines, and at least one
- a JSON code fence is stripped before parsing, because JSON mode occasionally returns one

A failure at any of these points returns the same thing to the person: a plain sentence, and the manual form underneath, untouched.

## What did not work

The first live run, with this input:

> We run a support bot on GPT-4-class models, about 40k chats a month, and the system prompt is long. There is also a nightly job that tags 200k support tickets for category and sentiment.

returned `200000` correctly for the monthly count and `6000000` for the tagging job. It had read "200k tickets" as a daily figure and multiplied by 30, because the only arithmetic rule in the prompt was "if they give a daily figure, multiply by 30" and the job was described as nightly.

The cost estimate it produced would have been 30 times too high for that line, and every recommendation after it would have been built on a number nobody typed.

The fix was to say what a bare count means, not just what a rate means: a count with no time period is already monthly, multiply only on an explicit daily or weekly rate, and prefer a stated total over a derived rate. Re-running the same paragraph returned `200000`, and a daily example ("10,000 support replies a day") returned `300000`, so the multiplication still works when the text actually asks for it.

Two smaller things from the same session:

- The first run also returned `quality: "strong"` for the nightly tagging job, marked as inferred. That is the documented default doing its job: the text says nothing about quality, so the form shows the tag and the person decides. It would have been worse to guess "cheapest" and not say so.
- I chose not to ask the model for a confidence score. A number between 0 and 1 from a model is not a measurement, and a per-field boolean is something a person can check at a glance.

## Where the guessed tags stop

The tag list is what the model reports, not a proof. On a later run the text said "each with a long fixed system prompt", the model used the 2000-token default for input tokens, and it did not list `inputTokensPerRequest` as guessed, even after the prompt named that exact case. The 900/350 defaults on the silent line were flagged correctly, so it is the hint wording it treats as a reading rather than a default.

I left it there instead of adding a second pass. A second call could check the list, but that doubles the cost and still trusts a model to audit itself. A rule in code could force-tag any value that equals a default, which would wrongly tag someone who actually typed 2,000. The form asks the person to check every value, the intro says the numbers can be rough, and the report prices nothing until they submit. That is the review that matters; the tags are a hint, and the docs say so.

## Cost

By the end of 2026-12-14 the checks had made 14 live calls, local and on the deployed site, for about $0.012 in total, priced from the usage the API returned rather than an estimate. The route allows five calls an hour per IP and 1,000 a day, and refuses before the call that would take the day past $2. At the 1,500-character and 600-token caps, 1,000 calls would cost $1.61, so the caps cannot reach the $5 limit the brief sets. That arithmetic is asserted in `intake.test.ts`, including a pessimistic case that counts every character as a token.
