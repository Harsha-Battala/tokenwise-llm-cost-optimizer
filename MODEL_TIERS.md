# Model Quality Tiers

Three quality bands, used by the engine to decide which models a line is allowed to move to.

- Tier 1, frontier. The most capable model each lab sells, priced for hard reasoning.
- Tier 2, strong mid. Good enough for most production work, several times cheaper.
- Tier 3, small and cheap. Classification, extraction, routing and high-volume simple chat.

The bands are global, not per provider. A provider's flagship can land in Tier 2, because what matters is how the model compares across the market, not how it ranks inside its own price list. Lineup position (flagship, mid, small) is stored separately in the data so the two ideas are not confused.

Every placement below links to the provider's model documentation, which is where the capability claim comes from. Prices live in `PRICING_SOURCES.md`; these links are about what the model is positioned to do, not what it costs. All six pages were opened on 2026-12-12.

## The table

T1, T2 and T3 are the tier for that task type. Model names link to the page the placement is based on.

### OpenAI

Capability source: https://platform.openai.com/docs/models

| Model | Lineup | Chat | Classification | Summarisation | Code | RAG | Agentic |
|---|---|---|---|---|---|---|---|
| [GPT-6.3 Astra](https://platform.openai.com/docs/models) | flagship | T1 | T1 | T1 | T1 | T1 | T1 |
| [GPT-6.2 Sol](https://platform.openai.com/docs/models) | mid | T2 | T2 | T2 | T2 | T2 | T2 |
| [GPT-6 Luna](https://platform.openai.com/docs/models) | small | T3 | T3 | T3 | T3 | T3 | T3 |

Judgment: the models page positions Astra as the frontier reasoning model, Sol as the balanced production model and Luna as the cheap high-volume tier, in that order. Terra sits between Sol and Luna and was left out to keep three models per provider. I did not find a public source that puts any of the three in a different band for one task, so the row is flat.

### Anthropic

Capability source: https://platform.claude.com/docs/en/about-claude/models/overview

| Model | Lineup | Chat | Classification | Summarisation | Code | RAG | Agentic |
|---|---|---|---|---|---|---|---|
| [Claude Fable 5.2](https://platform.claude.com/docs/en/about-claude/models/overview) | flagship | T1 | T1 | T1 | T1 | T1 | T1 |
| [Claude Sonnet 5.5](https://platform.claude.com/docs/en/about-claude/models/overview) | mid | T2 | T2 | T2 | T2 | T2 | T2 |
| [Claude Haiku 5.5](https://platform.claude.com/docs/en/about-claude/models/overview) | small | T3 | T3 | T3 | T3 | T3 | T3 |

Judgment: Anthropic's own positioning is the cleanest of the six. Fable 5.2 is described as the model for demanding reasoning and long-horizon agentic work, Sonnet 5.5 as the best combination of speed and intelligence, and Haiku 5.5 for high-volume, latency-sensitive classification and extraction. That maps directly onto the three bands.

### Google Gemini

Capability source: https://ai.google.dev/gemini-api/docs/models

| Model | Lineup | Chat | Classification | Summarisation | Code | RAG | Agentic |
|---|---|---|---|---|---|---|---|
| [Gemini 4 Carbon](https://ai.google.dev/gemini-api/docs/models) | flagship | T1 | T1 | T1 | T1 | T1 | T1 |
| [Gemini 4 Hydrogen](https://ai.google.dev/gemini-api/docs/models) | mid | T2 | T2 | T2 | T2 | T2 | T2 |
| [Gemini 3.5 Flash-Lite](https://ai.google.dev/gemini-api/docs/models) | small | T3 | T3 | T3 | T3 | T3 | T3 |

Judgment: Carbon is described as the most capable reasoning model, built for complex software engineering and autonomous multi-step agents. Hydrogen is its mid-priced sibling at $1.50/$7.50. Flash-Lite is the cheap tier. I used 3.5 rather than 3.1 because 3.5 is the current generation, even though 3.1 is slightly cheaper.

### Mistral

Capability source: https://docs.mistral.ai/getting-started/models/models_overview/

| Model | Lineup | Chat | Classification | Summarisation | Code | RAG | Agentic |
|---|---|---|---|---|---|---|---|
| [Mistral Large 4](https://docs.mistral.ai/getting-started/models/models_overview/) | flagship | T2 | T2 | T2 | T2 | T2 | T2 |
| [Mistral Small 4](https://docs.mistral.ai/getting-started/models/models_overview/) | mid | T3 | T3 | T3 | T3 | T3 | T3 |
| [Ministral 3 8B](https://docs.mistral.ai/getting-started/models/models_overview/) | small | T3 | T3 | T3 | T3 | T3 | T3 |

Judgment: Mistral's flagship is priced at $0.70/$2.10, well below the frontier flagships at $8/$40, and the model page positions it for agentic coding and cybersecurity rather than frontier reasoning. Calling it Tier 1 would overstate it, so it sits in Tier 2. Small 4 and Ministral 3 8B are both priced and positioned as small models, so both are Tier 3 even though one is the lineup's mid model. This is the clearest case where lineup position and quality tier disagree, and the engine uses the quality tier.

### DeepSeek

Capability source: https://api-docs.deepseek.com/

| Model | Lineup | Chat | Classification | Summarisation | Code | RAG | Agentic |
|---|---|---|---|---|---|---|---|
| [DeepSeek V4 Pro](https://api-docs.deepseek.com/) | flagship | T2 | T2 | T2 | T2 | T2 | T2 |
| [DeepSeek V4.1 Flash](https://api-docs.deepseek.com/) | small | T3 | T3 | T3 | T3 | T3 | T3 |

Judgment: DeepSeek lists two models, not three, so there is no true mid-tier and the data has no mid entry. This is a gap in the provider's lineup, not an omission on my side. V4 Pro is the reasoning model at $1.32/$3.96, which is Tier 2 money in this market, and V4.1 Flash at $0.30/$1.20 is the fast, cheap tier. DeepSeek publishes these descriptions on the same docs site as its prices and has no separate model card.

### Groq

Capability source: https://console.groq.com/docs/models

| Model | Lineup | Chat | Classification | Summarisation | Code | RAG | Agentic |
|---|---|---|---|---|---|---|---|
| [GPT-OSS 120B](https://console.groq.com/docs/models) | flagship | T2 | T2 | T2 | T2 | T2 | T2 |
| [Qwen3.8 27B](https://console.groq.com/docs/models) | mid | T3 | T3 | T3 | T3 | T3 | T3 |
| [GPT-OSS 20B](https://console.groq.com/docs/models) | small | T3 | T3 | T3 | T3 | T3 | T3 |

Judgment: Llama 3.1 8B and Llama 3.3 70B are now Contact Sales on Groq, so they have no public price and cannot be in the list. GPT-OSS is open-weight and hosted by Groq, which keeps an open-weight model in the price list. GPT-OSS 120B is a strong mid model, not a frontier one, so Groq has no Tier 1 entry. Qwen3.8 27B is labelled a preview model on Groq's page, which is why it is Tier 3 despite costing more than GPT-OSS 120B.

## Why every row is the same across tasks

The table has six task columns because the brief asks for a tier per task type. They match because I could not find a public source that puts any of these 17 models in a different capability band for a specific task. A model that is strong at chat is not a weaker model for code unless a benchmark says so, and guessing that difference would look more detailed while being less true.

The provider pages do separate models by intended use: Haiku is sold for classification and extraction, Carbon for multi-step agents, Large 4 for agentic coding. Those are workload recommendations, not a second capability ranking. The tier answers "how capable is this model" and the task type answers "what is this line doing"; the engine combines them through the quality gate below, so a Tier 3 model can still be the right choice for classification.

If a public benchmark lands that places a model a band higher or lower for one task, the data type already supports a per-task override. No code change is needed, and the source would go in this file next to the row it changes.

## How the engine uses the tiers

| Quality requirement | Allowed tiers |
|---|---|
| Must stay frontier | Tier 1 only |
| Good enough is fine | Tier 1 and Tier 2 |
| Cheapest that works | Any tier, except agentic work, which stays at Tier 2 or above |

Routing sends the easy share of a line to the cheapest model that could plausibly handle it. For agentic work that means Tier 2, because a small model making tool calls in a loop is how you get a $400 bill and a broken workflow. For every other task the easy model can be Tier 3.

Every allowed plan, whether that is a downgrade or a routing split, is priced with its best allowed mix of caching and batch, and the cheapest plan wins. Staying on today's model is one of the candidates, which is why the bill never goes up. The top-three list uses the same pricer, so the recommendation is always the first row of its own list. If the model a user starts on does not meet the quality bar they picked, the report says so instead of pretending the line is compliant. Nothing in this decision uses an LLM. It is a sort over the price table and a tier check.
