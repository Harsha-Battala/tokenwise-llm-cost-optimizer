# Customer Conversations

Three real conversations, 10 to 15 minutes each, with people who pay for LLM APIs. 150 to 300 words each.

These are notes from my own conversations, written up the same day. Nothing here is invented.

Recordings and chat exports stay private on my machine. They are gitignored and never published. Only the written notes below go in the repo, and names are initials unless the person was fine with the full name.

---

## Conversation 1

- Name: Pratap Raj Asthana, named with permission.
- Role: Founder and inference engineer, IndianSays.
- Company stage: Early stage, small team.
- Monthly LLM spend: API spend minimal; GPU and hosting under $150 a month.
- How we spoke: LinkedIn text, 2026-12-12, an hour.

Direct quotes:

1. "Instead of relying heavily on paid frontier APIs, we self-host quantized 7B/8B models via vLLM for core classification, routing, and extraction workflows—so our external API spend stays minimal."
2. "Splitting traffic so smaller open-weight models handle deterministic tasks while frontier models only see complex edge cases cut our inference overhead by ~70%."
3. "We built a custom two-stage Redis cache (exact-key match + cosine-similarity semantic lookup) rather than relying solely on provider-level prompt caching, since catching repeated queries before they even hit a model saves both latency and compute."
4. "For engineering teams to trust a '60% cost reduction' claim, they'll want side-by-side latency impact (p95/p99), accuracy/eval parity on their own prompts, and zero data-retention guarantees—plus proof that it handles retry spikes cleanly."

The most surprising thing they said:

He does not trust provider prompt caching. His team put a semantic cache in front of the model so repeated queries never reach it, saving latency too. I treated caching as a billing line; he treats it as architecture. Asked what makes a claim believable, he named p95 and p99 latency, eval parity on his own prompts, no retention and a retry-spike story, never the size of the number.

What it changed in the product:

The FAQ and sources now say the tool cannot see self-hosted GPU cost, so a team like his is not told to switch models when the cost is hardware. The results page will show its assumptions and per-lever split, so a claim can be checked.

---

## Conversation 2

- Name or initials:
- Role:
- Company stage:
- Approximate monthly LLM spend:

Direct quotes:

1.
2.
3.

The most surprising thing they said:

What it changed in the product:

---

## Conversation 3

- Name or initials:
- Role:
- Company stage:
- Approximate monthly LLM spend:

Direct quotes:

1.
2.
3.

The most surprising thing they said:

What it changed in the product:
