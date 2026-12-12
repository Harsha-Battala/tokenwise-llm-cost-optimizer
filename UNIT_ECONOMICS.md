# Unit Economics

## What a customer is worth

Meterline sells committed LLM capacity at roughly 20% below list price. The customer I am modelling spends $5,000 a month on APIs, so a 12 month commitment is $60,000 of revenue and $12,000 of gross profit at a 20% margin. That is $1,000 of gross profit per month per customer.

I am assuming a three year life before churn, which gives a lifetime gross profit of about $36,000. That is the number the acquisition cost has to sit under, with room to spare.

## What a report costs

The product is cheap to run. Vercel and Supabase on their entry paid plans, Resend for email, a domain, and the Gemini intake cap at $2 a day come to roughly $120 a month fixed. At 1,000 reports a month the variable model cost is about $10, because most visitors use the manual form and only a fraction use the AI box.

So the marginal cost of a report is close to zero. The real cost is attention: writing teardowns, answering threads, sending messages.

## Acquisition cost by channel

| Channel | Cost | Reports | Customers at 0.3% | CAC |
|---|---|---|---|---|
| Content and community | 60 hours a month, $1,800 at $30/hour | 1,000 | 3 | $600 |
| Newsletter sponsorship | $1,500 per send | 100 | 0.3 | $5,000 |
| Paid search at $2 CPC | $40 per completed report | 1 | 0.003 | $13,333 |

The content channel is the only one that works at this contract size. A $600 CAC against $12,000 of annual gross profit pays back in under a month. Newsletter sponsorship is defensible as a test, not as a plan. Paid search is a way to lose money until the average contract is several times larger.

## The funnel that has to hold

I am assuming 1,000 completed reports turn into:

- 150 emails, 15% of reports.
- 15 calls, 10% of those emails.
- 3 customers, 20% of calls.

That is a 0.3% report to customer rate. If email capture is 5% instead of 15%, the same traffic produces one customer instead of three, and CAC triples to $1,800. The business still works, but the content volume has to triple.

Two numbers would break the model. If fewer than 10% of reports show more than $1,000 a month in savings, there is no reason to book a call, and the funnel collapses at the first step. If the average committed contract is $20,000 instead of $60,000, gross profit per customer falls to $4,000 a year and the $600 CAC no longer pays back inside a quarter.

## What has to be true for $1M ARR in 18 months

$1M of ARR at a $60,000 contract is 17 customers. At 0.3% report to customer, that needs about 5,700 completed reports, or 315 a month, or roughly 10 a day. At a 30% completion rate that is 35 visitors a day, which is a modest content operation, not a paid acquisition budget.

The plan is therefore: 17 customers over 18 months, sourced from content and community, at a CAC under $1,000, with the tool's fixed cost covered by the first customer many times over. The risk is not the cost of the tool. It is whether 10 reports a day can consistently find $1,000 a month of savings, because that is what makes the call worth taking.
