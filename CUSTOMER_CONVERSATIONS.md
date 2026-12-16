# Customer Conversations

Three real conversations with people who pay for LLM services, written up from my own notes the same day. A few hundred words each. Nothing here is invented.

Recordings and chat exports stay private on my machine. They are gitignored and never published. Only the notes below go in the repo. Names are included only where the person agreed to it.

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

He does not trust provider prompt caching: his team runs a semantic cache in front of the model so repeated queries never reach it, which also saves latency. I treated caching as a billing line; he treats it as architecture. Asked what makes a claim believable, he named p95/p99 latency, eval parity, no retention and a retry-spike story, never the size of the number.

What it changed in the product:

The FAQ now says the tool cannot see self-hosted GPU cost, so a team like his is not told to switch when the cost is hardware; the results page shows its assumptions and per-lever split so a claim can be checked.

---

## Conversation 2

- Name: Deepanshu Dubey, named with permission.
- Role: AI Engineer, Octane Software Solutions.
- Company stage: Not stated in the thread.
- Monthly LLM spend: Not shared. He does not manage consolidated billing across his projects, so he would not give a figure he could not stand behind.
- How we spoke: LinkedIn text, 2026-12-11 to 2026-12-13.

Direct quotes:

1. "I don't currently have access to consolidated monthly API usage figures, so I wouldn't want to give you an inaccurate request estimate."
2. "I've also built a CostRouter project that explores model routing, semantic caching, and fallback mechanisms to reduce unnecessary LLM expenditure."
3. "I'm also familiar with provider-level prompt caching, although I haven't independently managed batch pricing across all providers."
4. "Ultimately, I wouldn't trust a claimed 60% reduction based on estimated token savings alone. I'd want measurable savings demonstrated on real workloads without degrading output quality."

The most surprising thing he said:

The surprise was not a number. He is the target user and had built routing, semantic caching and fallbacks himself, yet could not see his spend across projects; the missing piece is a trusted baseline, not ideas. He judged a 60% claim by whether it survives a controlled comparison on the same workloads, not by how neatly the saving was calculated.

What it changed in the product:

The results page now says the saving is an estimate until tested and tells the reader to run the recommended model on a sample of real traffic and compare output quality before switching; the FAQ says the same. I did not add a monthly spend field because this conversation showed how often that number does not exist; the tool computes spend from the workload instead.

---

## Conversation 3

- Name: Davi José Araújo, named in full.
- Role: Software and AI architect across three consulting firms; builds Java AI agents with Spring AI, MCP and Spring Boot.
- Company stage: Consulting across three companies.
- Monthly LLM spend: About $300/month in Claude subscriptions: two companies pay $100 each, he pays $100; not direct API calls.
- How we spoke: LinkedIn text, 2026-12-15, 8:42-9:54 PM.

Direct quotes:

1. "Across the three companies I work with, my Claude Code usage totaled approximately 5.095 billion tokens over 30 days" (2.21 billion, 1.335 billion and 1.55 billion by company). "Over the last 30 days, I made approximately 26,300 model requests, mostly using Claude Opus 5.5, with occasional use of Fable 5.2, Sonnet 5.5, Opus 4.8, and Haiku 5.5."
2. "Claude Code uses prompt caching: around 98% of the token volume consisted of cache reads. I'm not sure about batch pricing, since I use Claude through subscriptions rather than direct API calls."
3. "I'd want to see a trial using my actual development tasks, with a clear comparison of costs, output quality, and performance. And I'd need to understand how the tool would reduce my actual monthly spending, not just token usage."

The most surprising thing he said:

He does not pay per token: three $100 subscriptions cover 5.095 billion tokens in 30 days with 98% cache reads, two paid by clients. He tested open models, ChatGPT and Gemini last year; time keeps him on Claude.

What it changed in the product:

The FAQ now says TokenWise prices API list rates, not flat plans such as Claude Code, so his $300 subscription sits outside the calculator; it also backed the rule that a saving is an estimate until tested.
