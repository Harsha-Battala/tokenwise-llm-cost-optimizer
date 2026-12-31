# Pricing Sources

Every price the engine uses was copied by hand from the provider page linked on the same line. I opened all seven pages on 2026-12-12.

Units are US dollars per 1 million text tokens unless the line says otherwise. Rates are the standard pay-as-you-go tier on the global endpoint with short context.

The 17 models the calculator runs on come first in each section, in the format the brief asks for: model, input and output price, URL, checked date, followed by a prompt caching line and a batch line. Every other model on the same page was checked in the same pass and is listed below them so the comparison can be repeated; the last section explains why some of it is not in the product.

Where a provider publishes no separate cache write fee, the write line quotes the input price and says so, because a miss is still billed at the input rate. Caching and batch are only multiplied where the provider documents that the two stack, which as of 2026-12-12 is Anthropic alone.

## What the calculator uses

- OpenAI: gpt-6.3-astra, gpt-6.2-sol, gpt-6-luna
- Anthropic: claude-fable-5.2, claude-sonnet-5.5, claude-haiku-5.5
- Google: gemini-4-carbon, gemini-4-hydrogen, gemini-3.5-flash-lite
- Mistral: mistral-large-4, mistral-small-4, ministral-3-8b
- DeepSeek: deepseek-v4-pro, deepseek-flash
- Groq: gpt-oss-120b, qwen3.8-27b, gpt-oss-20b

## OpenAI

Source: https://developers.openai.com/api/docs/pricing
Checked: 2026-12-12

- gpt-6.3-astra: input $8.00 / output $40.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-12
- gpt-6.2-sol: input $2.00 / output $10.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-12
- gpt-6-luna: input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-12
- Prompt caching: write $10.00 / read $0.40 per 1M tokens (gpt-6.3-astra, 30 minute retention; 12 hour write is $20.00) — https://developers.openai.com/api/docs/pricing — checked 2026-12-12
- Prompt caching: write $2.50 / read $0.10 per 1M tokens (gpt-6.2-sol, 30 minute retention; 12 hour write is $5.00) — https://developers.openai.com/api/docs/pricing — checked 2026-12-12
- Prompt caching: write $0.125 / read $0.01 per 1M tokens (gpt-6-luna, 30 minute retention; 12 hour write is $0.25) — https://developers.openai.com/api/docs/pricing — checked 2026-12-12
- Batch: 50% off both directions, so $4.00 / $20.00 on Astra, $1.00 / $5.00 on Sol and $0.05 / $0.25 on Luna — https://developers.openai.com/api/docs/pricing — checked 2026-12-12

Long context, prompts over 272K tokens, used models only: gpt-6.3-astra $16.00 / $60.00 with $0.80 cache read and $20.00 / $40.00 write; gpt-6.2-sol $4.00 / $15.00 with $0.20 read and $5.00 / $10.00 write; gpt-6-luna $0.20 / $0.75 with $0.02 read and $0.25 / $0.50 write. The engine prices short context only, because a single line in the tool is not expected to carry a 272K prompt.

Also on the page, checked and not used:

- gpt-6.2-astra: input $8.00 / output $40.00; cache write $10.00 / $20.00, read $0.40; batch $4.00 / $20.00 — https://developers.openai.com/api/docs/pricing — checked 2026-12-12
- gpt-6.1-terra: input $1.00 / output $5.00; cache write $1.25 / $2.50, read $0.05; batch $0.50 / $2.50 — https://developers.openai.com/api/docs/pricing — checked 2026-12-12
- gpt-6-astra: input $10.00 / output $50.00; cache write $12.50 / $25.00, read $1.00; batch $5.00 / $25.00 — https://developers.openai.com/api/docs/pricing — checked 2026-12-12
- gpt-6.1-sol: input $2.00 / output $10.00; cache write $2.50 / $5.00, read $0.10; batch $1.00 / $5.00 — https://developers.openai.com/api/docs/pricing — checked 2026-12-12
- gpt-6-sol: input $2.00 / output $10.00; cache write $2.50 / $5.00, read $0.20; batch $1.00 / $5.00 — https://developers.openai.com/api/docs/pricing — checked 2026-12-12
- gpt-5.6-sol: input $5.00 / output $30.00; cache write $6.25 / $12.50, read $0.50; batch $2.50 / $15.00 — https://developers.openai.com/api/docs/pricing — checked 2026-12-12
- gpt-5.6-terra: input $2.00 / output $12.00; cache write $2.50 / $5.00, read $0.20; batch $1.00 / $6.00 — https://developers.openai.com/api/docs/pricing — checked 2026-12-12
- gpt-5.6-luna: input $0.20 / output $1.20; cache write $0.25 / $0.50, read $0.02; batch $0.10 / $0.60 — https://developers.openai.com/api/docs/pricing — checked 2026-12-12
- gpt-5.5: input $5.00 / output $30.00; cache read $0.50, no published write rate; batch $2.50 / $15.00 — https://developers.openai.com/api/docs/pricing — checked 2026-12-12
- gpt-5.5-pro: input $30.00 / output $180.00; no published cache rate; batch $15.00 / $90.00 — https://developers.openai.com/api/docs/pricing — checked 2026-12-12
- gpt-5.4: input $2.50 / output $15.00; cache read $0.25, no published write rate; batch $1.25 / $7.50 — https://developers.openai.com/api/docs/pricing — checked 2026-12-12
- gpt-5.4-pro: input $30.00 / output $180.00; no published cache rate; batch $15.00 / $90.00 — https://developers.openai.com/api/docs/pricing — checked 2026-12-12
- gpt-5.4-mini: input $0.75 / output $4.50; cache read $0.075, no published write rate; batch $0.375 / $2.25 — https://developers.openai.com/api/docs/pricing — checked 2026-12-12
- gpt-5.4-nano: input $0.20 / output $1.25; cache read $0.02, no published write rate; batch $0.10 / $0.625 — https://developers.openai.com/api/docs/pricing — checked 2026-12-12
- gpt-5.2: input $1.75 / output $14.00; cache read $0.175, no published write rate; batch $0.875 / $7.00 — https://developers.openai.com/api/docs/pricing — checked 2026-12-12
- gpt-5.2-pro: input $21.00 / output $168.00; no published cache rate; batch $10.50 / $84.00 — https://developers.openai.com/api/docs/pricing — checked 2026-12-12
- gpt-5.1: input $1.25 / output $10.00; cache read $0.125, no published write rate; batch $0.625 / $5.00 — https://developers.openai.com/api/docs/pricing — checked 2026-12-12
- gpt-4.1: input $2.00 / output $8.00; cache read $0.50; batch $1.00 / $4.00 — https://developers.openai.com/api/docs/pricing — checked 2026-12-12
- gpt-4.1-mini: input $0.40 / output $1.60; cache read $0.10; batch $0.20 / $0.80 — https://developers.openai.com/api/docs/pricing — checked 2026-12-12
- gpt-4o: input $2.50 / output $10.00; cache read $1.25; batch $1.25 / $5.00 — https://developers.openai.com/api/docs/pricing — checked 2026-12-12
- gpt-4o-mini: input $0.15 / output $0.60; cache read $0.075; batch $0.075 / $0.30 — https://developers.openai.com/api/docs/pricing — checked 2026-12-12

Notes: batch is 50% off and applies to the Batch API only; Flex is listed for some older models and is not modelled. Background requests on the five GPT-6 models are 30% below Standard for a 2-hour window and 40% below for 8 hours. Fast and Ultrafast are separate service levels at 2x and 3x, and Ultrafast has promotional pricing until 2027-02-28. Regional processing and FedRAMP add 10%; Private Inference adds 40%. Image, realtime, audio, transcription, embedding and fine-tuning rates are on their own tabs and out of scope for a text cost tool.

## Anthropic

Source: https://platform.claude.com/docs/en/about-claude/pricing
Checked: 2026-12-12

- claude-fable-5.2: input $8.00 / output $40.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-12
- claude-sonnet-5.5: input $2.00 / output $10.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-12
- claude-haiku-5.5: input $0.10 / output $0.50 per 1M tokens, prompts up to 100,000 tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-12
- Prompt caching: write $10.00 / read $0.20 per 1M tokens (claude-fable-5.2, 5 minute write; 1 hour write is $16.00) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-12
- Prompt caching: write $2.50 / read $0.10 per 1M tokens (claude-sonnet-5.5, 5 minute write; 1 hour write is $4.00) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-12
- Prompt caching: write $0.125 / read $0.01 per 1M tokens (claude-haiku-5.5, 5 minute write; 1 hour write is $0.20) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-12
- Batch: 50% off both directions and documented to stack with caching, so $4.00 / $20.00 on Fable 5.2, $1.00 / $5.00 on Sonnet 5.5 and $0.05 / $0.25 on Haiku 5.5 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-12

Also on the page, checked and not used:

- claude-mythos-5.2: input $8.00 / output $40.00; cache write $10.00 / $16.00, read $0.20; batch $4.00 / $20.00; limited availability for verified organizations — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-12
- claude-fable-5.1: input $10.00 / output $50.00; cache write $12.50 / $20.00, read $0.25; batch $5.00 / $25.00 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-12
- claude-mythos-5.1: input $10.00 / output $50.00; cache write $12.50 / $20.00, read $0.25; batch $5.00 / $25.00; limited availability for verified organizations — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-12
- claude-fable-5: input $10.00 / output $50.00; cache write $12.50 / $20.00, read $1.00; batch $5.00 / $25.00 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-12
- claude-mythos-5: input $10.00 / output $50.00; cache write $12.50 / $20.00, read $1.00; batch $5.00 / $25.00; limited availability for verified organizations — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-12
- claude-opus-5.5: input $4.00 / output $20.00; cache write $5.00 / $8.00, read $0.20; batch $2.00 / $10.00 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-12
- claude-opus-5: input $5.00 / output $25.00; cache write $6.25 / $10.00, read $0.50; batch $2.50 / $12.50 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-12
- claude-opus-4.8: input $5.00 / output $25.00; cache write $6.25 / $10.00, read $0.50; batch $2.50 / $12.50 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-12
- claude-opus-4.7: input $5.00 / output $25.00; cache write $6.25 / $10.00, read $0.50; batch $2.50 / $12.50 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-12
- claude-opus-4.6: input $5.00 / output $25.00; cache write $6.25 / $10.00, read $0.50; batch $2.50 / $12.50 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-12
- claude-opus-4.5: input $5.00 / output $25.00; cache write $6.25 / $10.00, read $0.50; batch $2.50 / $12.50 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-12
- claude-opus-4.1: input $15.00 / output $75.00; cache write $18.75 / $30.00, read $1.50; batch $7.50 / $37.50; retired except on Google Cloud and Bedrock — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-12
- claude-opus-4: input $15.00 / output $75.00; cache write $18.75 / $30.00, read $1.50; batch $7.50 / $37.50; retired except on Google Cloud — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-12
- claude-sonnet-5: input $2.00 / output $10.00; cache write $2.50 / $4.00, read $0.20; batch $1.00 / $5.00 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-12
- claude-sonnet-4.6: input $3.00 / output $15.00; cache write $3.75 / $6.00, read $0.30; batch $1.50 / $7.50 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-12
- claude-sonnet-4.5: input $3.00 / output $15.00; cache write $3.75 / $6.00, read $0.30; batch $1.50 / $7.50; retired except on Bedrock — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-12
- claude-sonnet-4: input $3.00 / output $15.00; cache write $3.75 / $6.00, read $0.30; batch $1.50 / $7.50; retired except on Google Cloud — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-12
- claude-haiku-5.5, prompts over 100,000 tokens: input $0.50 / output $2.50; cache write $0.625 / $1.00, read $0.05; batch $0.25 / $1.25 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-12
- claude-haiku-4.5: input $1.00 / output $5.00; cache write $1.25 / $2.00, read $0.10; batch $0.50 / $2.50 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-12

Notes: a 5-minute write costs 1.25x input and a 1-hour write costs 2x. Read multipliers are 0.025x on Fable 5.2, Mythos 5.2, Fable 5.1 and Mythos 5.1, 0.05x on Opus 5.5 and Sonnet 5.5, and 0.1x on everything else. Batch is 50% off both directions and the docs say it stacks with caching. Models from 4.6 onward carry the full 1M context at standard pricing; Haiku 5.5 switches to its higher row once a single request passes 100,000 prompt tokens, counting cache reads and writes. Models from 4.7 onward tokenize the same text to roughly 30% more tokens, so a bill on a newer model is not directly comparable with an older one at the same word count. US-only inference is 1.1x on every token type. Fast mode is 2x list and not available with Batch. Tools, Managed Agents, web search and cloud marketplace rates are out of scope.

## Google Gemini

Source: https://ai.google.dev/gemini-api/docs/pricing
Checked: 2026-12-12

- gemini-4-carbon: input $4.00 / output $20.00 per 1M tokens, thinking tokens included — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-12
- gemini-4-hydrogen: input $1.50 / output $7.50 per 1M tokens, thinking tokens included — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-12
- gemini-3.5-flash-lite: input $0.30 / output $2.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-12
- Prompt caching: write $4.00 / read $0.20 per 1M tokens (gemini-4-carbon, implicit caching so there is no separate write fee and a miss is billed at the input rate) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-12
- Prompt caching: write $1.50 / read $0.075 per 1M tokens (gemini-4-hydrogen, implicit caching, same rule) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-12
- Prompt caching: write $0.30 / read $0.03 per 1M tokens plus $1.00 per 1M tokens per hour of storage (gemini-3.5-flash-lite, explicit caching; the storage fee is not modelled) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-12
- Batch: 50% off where supported, so $2.00 / $10.00 on Carbon, $0.75 / $3.75 on Hydrogen and $0.15 / $1.25 on Flash-Lite — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-12

Also on the page, checked and not used:

- gemini-4-neon: input $3.00 / output $15.00; cache read $0.15, implicit caching only; batch $1.50 / $7.50 — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-12
- gemini-4-argon: deprecated, no longer selectable in AI Studio from 2026-12-15 and auto-routes to gemini-4-carbon at $4.00 / $20.00 with a $0.20 read — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-12
- gemini-3.8-flash: input $0.75 ($1.50 from 2027-01-01) / output $3.75 ($7.50 from 2027-01-01); cache read $0.075 ($0.15 from 2027-01-01) plus $0.50 per 1M tokens per hour of storage — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-12
- gemini-3.6-flash: input $0.75 ($1.50 from 2027-01-01) / output $3.75 ($7.50 from 2027-01-01); cache read $0.075 ($0.15 from 2027-01-01) plus $0.50 per 1M tokens per hour of storage — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-12
- gemini-3.1-flash-lite: input $0.25 / output $1.50, audio input $0.50 and audio cache read $0.05; cache read $0.025 plus $1.00 per 1M tokens per hour of storage; batch $0.125 / $0.75 — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-12
- gemini-3.1-pro-preview: input $2.00 up to 200K or $4.00 above, output $12.00 up to 200K or $18.00 above; cache read $0.20 or $0.40 plus $4.50 per 1M tokens per hour of storage; batch 50% off — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-12
- gemini-3-flash-preview: input $0.50 / output $3.00, audio input $1.00 and audio read $0.10; cache read $0.05 plus $1.00 per 1M tokens per hour of storage; batch 50% off — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-12
- gemini-2.5-flash-lite: input $0.10 / output $0.40, audio input $0.30 and audio read $0.03; cache read $0.01 plus $1.00 per 1M tokens per hour of storage; batch 50% off — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-12
- gemini-decision-1: input $0.10 / output none, classification only, no Batch support — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-12
- gemma-4: free on the free tier; the page lists no paid token, cache or tuning rate — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-12
- Gemini 4 Argon: input $2 / output $0.10 - https://cloud.google.com/model-garden/pricing

Notes: paid tier. The Gemini 4 models use implicit caching only and publish no separate write fee, so a miss is billed at the input rate; the engine stores that input price as the write price, because a zero would make misses free and invent a saving. From 2027-01-12, Gemini 4 writes cost 1.25x input with a 5-minute default TTL. Batch is 50% off where supported, which excludes Genie 4 and Decision 1. Thinking tokens bill at the output rate. Live, transcribe, TTS, image, video, music, embedding and robotics models are on the same page and out of scope here, as are search, maps and code-execution tool fees.

## Mistral

Source: https://docs.mistral.ai/inference/pricing
Checked: 2026-12-12

- mistral-large-4: input $0.70 / output $2.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-12
- mistral-small-4: input $0.15 / output $0.60 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-12
- ministral-3-8b: input $0.15 / output $0.15 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-12
- Prompt caching: write $0.70 / read $0.07 per 1M tokens (mistral-large-4; no separate write fee, so a miss is billed at the input rate) — https://docs.mistral.ai/inference/pricing — checked 2026-12-12
- Prompt caching: not published for mistral-small-4 or ministral-3-8b, so the engine treats both as no-cache models — https://docs.mistral.ai/inference/pricing — checked 2026-12-12
- Batch: 50% off both directions, so $0.35 / $1.05 on Large 4, $0.075 / $0.30 on Small 4 and $0.075 / $0.075 on Ministral 3 8B — https://docs.mistral.ai/inference/pricing — checked 2026-12-12

Also on the page, checked and not used:

- ministral-3-14b: input $0.20 / output $0.20; no cached input rate; batch $0.10 / $0.10 — https://docs.mistral.ai/inference/pricing — checked 2026-12-12
- ministral-3-3b: input $0.10 / output $0.10; no cached input rate; batch $0.05 / $0.05 — https://docs.mistral.ai/inference/pricing — checked 2026-12-12
- mistral-7b: input $0.25 / output $0.25; no cached input rate; batch $0.125 / $0.125 — https://docs.mistral.ai/inference/pricing — checked 2026-12-12
- magistral-small: input $0.50 / output $1.50; no cached input rate; batch $0.25 / $0.75 — https://docs.mistral.ai/inference/pricing — checked 2026-12-12
- magistral-medium: input $2.00 / output $5.00; no cached input rate; batch $1.00 / $2.50 — https://docs.mistral.ai/inference/pricing — checked 2026-12-12
- glm-5.4: input $1.40 / output $4.40; cache read $0.14; batch $0.70 / $2.20 — https://docs.mistral.ai/inference/pricing — checked 2026-12-12
- deepseek-v4.1-flash: input $0.30 / output $1.20; cache read $0.007; batch $0.15 / $0.60 — https://docs.mistral.ai/inference/pricing — checked 2026-12-12

Notes: the page has Standard, Batch and Priority tabs; batch is 50% off, which is where the batch column above comes from. Regional inference on the EU endpoint adds 10%, so these are the global rates. Small 4 and the Ministral models publish no cached input price, so the data file marks them as no-cache rather than assuming a discount. OCR, Voxtral audio and embedding models are on the same page and out of scope.

## DeepSeek

Source: https://api-docs.deepseek.com/quick_start/pricing
Checked: 2026-12-12

- deepseek-v4-pro: input $1.32 / output $3.96 per 1M tokens at peak, half price off-peak — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-12
- deepseek-flash: input $0.30 / output $1.20 per 1M tokens at peak, half price off-peak — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-12
- Prompt caching: write $1.32 / read $0.044 per 1M tokens (deepseek-v4-pro; a miss is billed at the input rate) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-12
- Prompt caching: write $0.30 / read $0.006 per 1M tokens (deepseek-flash; a miss is billed at the input rate) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-12
- Batch: no batch API and no batch rate published — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-12

Notes: peak hours are 01:00 to 04:00 and 06:00 to 10:00 UTC, Monday to Friday, excluding Chinese public holidays. Every other hour, including all weekend, is off-peak at half price. The data file stores peak, which is the worst case. There is no batch API. The model name is `deepseek-flash`; the legacy `deepseek-v4-flash` names still resolve to the same V4.1 Flash model and price. One thing to keep in mind: this page lists two models, so the provider has no mid-tier entry in the calculator. Search, fetch, file parsing, OCR, TTS and ASR are billed separately and out of scope.

## Groq

Source: https://console.groq.com/docs/models
Checked: 2026-12-12

- gpt-oss-120b: input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-12
- qwen3.8-27b: input $0.80 / output $4.00 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-12
- gpt-oss-20b: input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-12
- Prompt caching: no cached token price published on the page, so the engine treats all three as no-cache models — https://console.groq.com/docs/models — checked 2026-12-12
- Batch: no batch discount published — https://console.groq.com/docs/models — checked 2026-12-12

Notes: Llama 3.1 8B and Llama 3.3 70B are marked Enterprise with Contact Sales, so they have no public rate and cannot sit in a price table. Qwen3.8 27B is in the Preview list, which makes it the weaker production choice of the three even though it is the most expensive. Groq publishes prompt caching as a documentation feature but no cached token price on this page, and no batch discount, so both are off in the data file. Whisper, TTS, OCR, prompt-guard and safety models are out of scope.

## xAI

Source: https://docs.x.ai/developers/pricing
Checked: 2026-12-12

- grok-4.7: input $2.00 / output $6.00 per 1M tokens below 200K prompt tokens; cache read $0.50; batch 20% off at $1.60 / $4.80 — https://docs.x.ai/developers/pricing — checked 2026-12-12
- grok-4.3: input $1.25 / output $2.50 below 200K prompt tokens; cache read $0.20; batch 20% off at $1.00 / $2.00 — https://docs.x.ai/developers/pricing — checked 2026-12-12

Notes: at 200K prompt tokens and above, Grok 4.7 doubles to $4.00 / $12.00 with a $1.00 read, and Grok 4.3 doubles to $2.50 / $5.00 with a $0.40 read. The 20% batch discount applies to every token type. The US endpoint is 1.1x and is available for 4.7 and 4.6 only. xAI is a seventh provider outside the six in the calculator; it is recorded because it was part of the same price sweep.

## Why some verified models are not used

The data file keeps one flagship, one mid and one small model per provider, which is 17 entries. DeepSeek only lists two general-purpose models, so it has no mid entry and the file says so. The extra models above are real and verified, but adding them would not change the shape of the recommendation: Opus 5.5, GPT-6.1 Terra, Ministral 3 3B and Gemini 3.1 Flash-Lite sit between models already in the list at similar quality. Gemini 4 Neon is the one that would move the answer, since it is frontier-class at $3.00 / $15.00 and would lower the frontier floor; it is left out to keep the lineup at three per provider. Grok is a seventh provider with no public quality benchmark I can cite, so placing it in the global tier table would be a guess.

## Not included

- Image, audio, video, embedding, reranking and music pricing. This product prices text workloads only.
- Self-hosted inference on your own GPUs. A vLLM deployment is a hardware and operations cost, not a token price.
- Cloud marketplace rates on Bedrock, Vertex, Azure and Foundry. They carry their own uplifts and need a separate comparison.
- Enterprise and negotiated rates. Nothing there can be verified publicly.
- Free tiers. The tool is for teams that already pay, and free quotas would understate their bill.

## Checked date

`PRICING_CHECKED_ON` in `src/lib/pricing.ts` is 2026-12-12, and every model entry carries the same date next to its source URL. The results page shows the date so a reader knows how fresh the numbers are. When a price moves, the fix is one line in the data file and a new date, not a change to the engine.
