# Customer Conversations

Three real conversations with people who pay for LLM APIs, written up from my own notes the same day. 150 to 300 words each.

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

- Name: Deepanshu D., first name and initial; he did not say either way.
- Role: AI Engineer, Octane Software Solutions.
- Company stage: Not stated in the thread.
- Monthly LLM spend: Not shared. He does not manage consolidated billing across the projects he works on, so he would not give a figure he could not stand behind.
- How we spoke: LinkedIn text, 2026-12-11 to 2026-12-13.

Direct quotes:

1. "I don't currently have access to consolidated monthly API usage figures, so I wouldn't want to give you an inaccurate request estimate."
2. "I've also built a CostRouter project that explores model routing, semantic caching, and fallback mechanisms to reduce unnecessary LLM expenditure."
3. "I'm also familiar with provider-level prompt caching, although I haven't independently managed batch pricing across all providers."
4. "Ultimately, I wouldn't trust a claimed 60% reduction based on estimated token savings alone. I'd want measurable savings demonstrated on real workloads without degrading output quality."

The most surprising thing he said:

The surprise was not a number. He is exactly the target user, and he had already built routing, semantic caching and fallbacks himself, yet he could not see what he spends across projects. The missing piece is a trusted baseline, not ideas. He judged a 60% claim by whether it survives a controlled comparison on the same workloads, not by how neatly the saving was calculated.

What it changed in the product:

The results page now says the saving is an estimate until it is tested, and tells the reader to run the recommended model on a sample of real traffic and compare output quality before switching. The FAQ says the same. I did not add a monthly spend field on top of the per-line token inputs, because this conversation showed how often that number simply does not exist; the tool computes spend from the workload instead.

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
