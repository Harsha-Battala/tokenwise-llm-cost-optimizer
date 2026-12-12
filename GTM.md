# Go-To-Market

## Who this is for

The buyer is an AI engineer or founding engineer at a seed to Series A software company, usually 10 to 50 people, with one or two LLM features in production. Their team pays between $1,000 and $20,000 a month across one or two providers. There is no finance person watching the API bill and no one whose job title mentions cost.

The person who feels the pain is the engineer on call when the usage dashboard spikes, not the CTO.

## The moment they need it

Three things send them looking:

1. A monthly invoice jumps 2x or more after a launch, and nobody changed the product on purpose.
2. A customer asks for a discount, or a founder asks why gross margin moved.
3. They are about to sign a committed-use deal and want to know what the workload would cost on a different model mix.

At that moment they search things like "reduce OpenAI API costs", "LLM cost calculator", "GPT vs Claude price per million tokens", or they post the bill in a community and ask if it looks normal. The tool has to be the first useful answer in that thread, not a sales page.

## Where they are

- r/LLMDevs and r/LocalLLaMA, especially threads about bills and model choice.
- Hacker News, on posts about API pricing changes and "our bill tripled" writeups.
- AI Engineer and Latent Space communities, including the Discords and the conference slack.
- X lists of people who build with APIs and post screenshots of dashboards.
- LinkedIn, where engineers announce launches and complain about inference costs in the comments.

## First 100 users in 30 days, no paid budget

The plan is 20 posts, not one launch.

1. Publish a teardown of ten public "our LLM bill exploded" stories, with the workload priced properly. Each teardown links to the calculator with the numbers pre-filled. This is the main engine, because it is useful even to people who never run their own report.
2. Answer every pricing question in r/LLMDevs and the AI Engineer Discord with a real number and a link. No drive-by links; answer first.
3. Send 50 direct messages to engineers who posted a bill in the last 90 days, offering to price it for free.
4. One Show HN on the calculator, with the assumptions and the price sources visible, because that crowd will check.
5. Ask two newsletters for a swap rather than a sponsorship. The tool gives their readers a free report; they get a piece with original data.

Target: 200 visitors in week one, 60 completed reports, 12 emails, 2 calls.

## The one channel only Meterline could use

Meterline already talks to companies about committed-use contracts, so it knows what real workloads cost by stage and team size. TokenWise can show a benchmark after the report: "teams at your stage with this workload spend between $X and $Y". No independent calculator has that data. It has to be aggregated and anonymised, never a single customer's numbers, but it turns a generic calculator into a comparison only Meterline can make.

## What week one looks like if it works

- 200 visitors, 30% finish a report.
- 20% of reports leave an email, which is high, so 5% is the honest floor.
- 2 calls booked from reports showing more than $1,000 a month in savings.
- At least one report where the honest answer is "you are already efficient", because that proves the tool is not a sales gimmick.
