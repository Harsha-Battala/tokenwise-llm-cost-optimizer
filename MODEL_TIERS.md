# Model Quality Tiers

Three quality bands, used by the engine to decide which models a line is allowed to move to.

- Tier 1, frontier. The most capable model each lab sells, priced for hard reasoning.
- Tier 2, strong mid. Good enough for most production work, several times cheaper.
- Tier 3, small and cheap. Classification, extraction, routing and high-volume simple chat.

The bands are global, not per provider. A provider's flagship can land in Tier 2, because what matters is how the model compares across the market, not how it ranks inside its own price list. Lineup position (flagship, mid, small) is stored separately in the data so the two ideas are not confused.

## The table

Every model was checked on 2026-12-12 on the source listed under each provider. T1, T2 and T3 are the tier for that task type.

### OpenAI

Source: https://developers.openai.com/api/docs/pricing

| Model | Lineup | Chat | Classification | Summarisation | Code | RAG | Agentic |
|---|---|---|---|---|---|---|---|
| GPT-6.3 Astra | flagship | T1 | T1 | T1 | T1 | T1 | T1 |
| GPT-6.2 Sol | mid | T2 | T2 | T2 | T2 | T2 | T2 |
| GPT-6 Luna | small | T3 | T3 | T3 | T3 | T3 | T3 |

Judgment: the pricing page lists a ladder of text models from $8/$40 down to $0.10/$0.50. Astra, Sol and Luna are the three distinct capability steps I use. Terra sits between Sol and Luna and was left out to keep three models per provider.

### Anthropic

Source: https://platform.claude.com/docs/en/about-claude/pricing

| Model | Lineup | Chat | Classification | Summarisation | Code | RAG | Agentic |
|---|---|---|---|---|---|---|---|
| Claude Fable 5.2 | flagship | T1 | T1 | T1 | T1 | T1 | T1 |
| Claude Sonnet 5.5 | mid | T2 | T2 | T2 | T2 | T2 | T2 |
| Claude Haiku 5.5 | small | T3 | T3 | T3 | T3 | T3 | T3 |

Judgment: the page describes Fable 5.2 as the model for demanding reasoning and long-horizon agentic work, Sonnet 5.5 as the best combination of speed and intelligence, and Haiku 5.5 for high-volume, latency-sensitive classification, extraction and routing. That is the provider's own positioning, and it matches the three bands.

### Google Gemini

Source: https://ai.google.dev/gemini-api/docs/pricing

| Model | Lineup | Chat | Classification | Summarisation | Code | RAG | Agentic |
|---|---|---|---|---|---|---|---|
| Gemini 4 Carbon | flagship | T1 | T1 | T1 | T1 | T1 | T1 |
| Gemini 4 Hydrogen | mid | T2 | T2 | T2 | T2 | T2 | T2 |
| Gemini 3.5 Flash-Lite | small | T3 | T3 | T3 | T3 | T3 | T3 |

Judgment: Carbon is described on the page as the most capable reasoning model, built for complex software engineering and autonomous multi-step agents. Hydrogen is the mid-priced sibling at $1.50/$7.50. Flash-Lite is the cheap tier; I used 3.5 rather than 3.1 because 3.5 is the current generation, even though 3.1 is slightly cheaper.

### Mistral

Sources: https://docs.mistral.ai/inference/pricing and the model pages

| Model | Lineup | Chat | Classification | Summarisation | Code | RAG | Agentic |
|---|---|---|---|---|---|---|---|
| Mistral Large 4 | flagship | T2 | T2 | T2 | T2 | T2 | T2 |
| Mistral Small 4 | mid | T3 | T3 | T3 | T3 | T3 | T3 |
| Ministral 3 8B | small | T3 | T3 | T3 | T3 | T3 | T3 |

Judgment: Mistral's flagship is priced at $0.70/$2.10, well below the frontier flagships at $8/$40, and the model page positions it for agentic coding and cybersecurity rather than frontier reasoning. Calling it Tier 1 would overstate it, so it sits in Tier 2. Mistral Small 4 and Ministral 3 8B are both priced as small models, so both are Tier 3 even though one is the lineup's mid model. This is the clearest case where lineup position and quality tier disagree, and the engine uses the quality tier.

### DeepSeek

Source: https://api-docs.deepseek.com/quick_start/pricing

| Model | Lineup | Chat | Classification | Summarisation | Code | RAG | Agentic |
|---|---|---|---|---|---|---|---|
| DeepSeek V4 Pro | flagship | T2 | T2 | T2 | T2 | T2 | T2 |
| DeepSeek V4.1 Flash | small | T3 | T3 | T3 | T3 | T3 | T3 |

Judgment: DeepSeek lists two models, not three, so there is no true mid-tier and the data has no mid entry. This is a gap in the provider's current lineup, not an omission on my side. V4 Pro is a strong open-weight model at $1.32/$3.96, which is Tier 2 money, and V4.1 Flash at $0.30/$1.20 is Tier 3.

### Groq

Source: https://console.groq.com/docs/models

| Model | Lineup | Chat | Classification | Summarisation | Code | RAG | Agentic |
|---|---|---|---|---|---|---|---|
| GPT-OSS 120B | flagship | T2 | T2 | T2 | T2 | T2 | T2 |
| Qwen3.8 27B | mid | T3 | T3 | T3 | T3 | T3 | T3 |
| GPT-OSS 20B | small | T3 | T3 | T3 | T3 | T3 | T3 |

Judgment: Llama 3.1 8B and Llama 3.3 70B are now Contact Sales on Groq, so they have no public price and cannot be in the list. GPT-OSS is an open-weight model hosted by Groq, which keeps an open-weight model in the price list. GPT-OSS 120B is a strong mid model, not a frontier one, so Groq has no Tier 1 entry. Qwen3.8 27B is labelled a preview model on Groq's page, which is why it is Tier 3 despite the higher price than GPT-OSS 120B.

## Why the rows are flat

Every model has the same tier for all six task types. A model can be Tier 3 for classification and Tier 1 for code generation, but that is a permission, not a requirement, and I could not find a public source that justifies moving any of these models up a band for one task. Guessing a per-task upgrade would be the same mistake as guessing a price: it looks more detailed while being less true. If a benchmark lands that changes one placement, the fix is a `taskTiers` override on that model, which the type already supports.

## How the engine uses the tiers

| Quality requirement | Allowed tiers |
|---|---|
| Must stay frontier | Tier 1 only |
| Good enough is fine | Tier 1 and Tier 2 |
| Cheapest that works | Any tier, except agentic work, which stays at Tier 2 or above |

Routing sends the easy share of a line to the cheapest model that could plausibly handle it. For agentic work that means Tier 2, because a small model making tool calls in a loop is how you get a $400 bill and a broken workflow. For every other task the easy model can be Tier 3.

Every allowed plan, whether that is a downgrade or a routing split, is priced with its best allowed mix of caching and batch, and the cheapest plan wins. Staying on today's model is one of the candidates, which is why the bill never goes up. The top-three list uses the same pricer, so the recommendation is always the first row of its own list. Nothing in this decision uses an LLM. It is a sort over the price table and a tier check.
