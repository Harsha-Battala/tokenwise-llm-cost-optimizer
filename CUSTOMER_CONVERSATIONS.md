# Customer Conversations

Three real conversations with people who pay for LLM services, written up from my own notes the same day. A few hundred words each.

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

- Name: Deepanshu Dubey, named with permission.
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

- Name: Davi José Araújo, named in full.
- Role: Software and AI architect working with three consulting companies; builds AI agents in production for Java teams with Spring AI, MCP and Spring Boot.
- Company stage: Consulting across three companies.
- Monthly LLM spend: About $300 a month in Claude subscriptions: two of the three companies provide a $100 Claude subscription each, and he pays $100 a month himself for the third. He uses Claude through subscriptions rather than direct API calls.
- How we spoke: LinkedIn text, 2026-12-15, between 8:42 and 9:54 PM.

Direct quotes:

1. "I use Fable 5.2 for planning, Opus 5.5 for code development, and Sonnet 5.5 for regression and end-to-end testing."
2. "Across the three companies I work with, my Claude Code usage totaled approximately 5.095 billion tokens over 30 days" (2.21 billion, 1.335 billion and 1.55 billion by company). "Over the last 30 days, I made approximately 26,300 model requests, mostly using Claude Opus 5.5, with occasional use of Fable 5.2, Sonnet 5.5, Opus 4.8, and Haiku 5.5."
3. "Claude Code uses prompt caching: around 98% of the token volume consisted of cache reads. I'm not sure about batch pricing, since I use Claude through subscriptions rather than direct API calls."
4. "I'd want to see a trial using my actual development tasks, with a clear comparison of costs, output quality, and performance. And I'd need to understand how the tool would reduce my actual monthly spending, not just token usage."

The most surprising thing he said:

He does not pay per token. Three flat $100 Claude subscriptions cover 5.095 billion Claude Code tokens in 30 days, about 26,300 requests mostly on Opus 5.5, with roughly 98% of the token volume as cache reads. Two subscriptions come from clients and one from his own pocket. He tested open models, ChatGPT and Gemini last year; time is what keeps him on Claude. For a 60% claim he wants a trial on his own development tasks comparing cost, output quality and performance, plus a clear answer on how token savings reduce his actual monthly bill, not just his token count.

What it changed in the product:

It drew a scope line in the FAQ: TokenWise prices per-token API list rates and does not price flat subscription plans such as Claude Code, so his $300 subscription bill is outside the calculator. It also backed the results-page rule that a saving is an estimate until tested on real traffic. His criteria set the bar for any later trial: the customer's own tasks, cost, output quality and performance side by side, and a clear path from token savings to a lower monthly bill.
