# Landing Copy

## Hero

Headline: Make every token count.

Subheadline: Most teams pick one model at launch and never revisit it. TokenWise shows what your LLM workload should cost, and which levers get you there.

Primary CTA: Run my workload

Secondary CTA: See how the math works

Small print: No login, no API keys. Describe the workload in a sentence, or type the numbers. Prices checked 2026-12-12.

## What it does

- Right-size the model: See which cheaper models still clear your quality bar, with every tier traced to the provider's docs and every price to its pricing page.
- Find the missing levers: Prompt caching, batch pricing and routing, priced with each provider's real rates instead of rules of thumb.
- Trust the number: Deterministic math, visible assumptions and a source link for every price. No invented savings.

## Social proof

Mocked, and labelled as mocked on the page:

"Built for teams spending $500 to $50,000 a month on LLM APIs."

No logos, no invented company names, no fake quotes.

## How it works, three steps

1. Describe the work in a sentence, or fill the form in yourself. Requests per month, tokens per request, the model you use today, and how good the answer has to be.
2. Read the bill. A line-by-line cost for today's setup, with each assumption next to the number.
3. Work through the levers. A cheaper model that still clears your quality bar, prompt caching, batch pricing, or routing the easy requests.

## FAQ

**Is my data stored?**
Only when you ask it to. Pricing runs in the browser and the draft stays there. If you create a share link, the saved report has a random ID and stores the workload you typed, not your name, company or email; the share page recomputes the price when someone opens it. If you ask for the link by email, your address goes into a separate lead row. The price-alert signup also stores your address in that lead table. Pasting a description sends it to Google's Gemini API to fill the form, and TokenWise does not keep the pasted text. Typing the form by hand sends nothing.

**How accurate is this?**
The arithmetic is deterministic, so the same inputs give the same answer. The inputs themselves are estimates: tokens per request, the share of requests that can wait for batch, and the share of input that repeats. The report shows those assumptions so you can change them. Prices come from provider pages and every price links to its source; the checked date is printed on the report. The report also tells you to run the recommended model on real traffic and compare output quality before switching, because a cost estimate cannot promise the answers stay as good.

**Do I have to write a description?**
No. The description box is a shortcut for filling the form. The reader is a cheap model that only returns numbers; it cannot pick prices or change the price list. Fields it guessed are tagged so you can check them before anything is priced. If the call fails, times out, or the daily allowance is used up, the form is still there with your text in place.

**Do I need to connect my OpenAI or Anthropic account?**
No. There is no login and no API key. You type the workload and the tool prices it against public list rates. That means it shows list-price savings, not your negotiated rate.

**What if I pay for a subscription plan such as Claude Code or ChatGPT Plus?**
TokenWise prices per-token API list rates from the workload you type. It cannot price a flat monthly subscription, so it will not tell you whether your plan is cheaper than API billing. Use it for work you pay for by usage.

**Which providers and models are supported?**
OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek and Groq: 17 models in total, with a flagship, mid and small model where the provider offers all three. Prices come from the provider pages and the checked date is printed on every report.

**What if we self-host our models?**
Then most of your cost is not in this tool. TokenWise prices API list rates, and a GPU bill from vLLM or a similar runtime is a different number. Use it for the traffic you still send to an API.

**Why is this free?**
TokenWise is built by Meterline. When a report shows savings large enough to be worth a conversation, it offers a 15 minute call. When savings are small, it says so and offers a price-alert signup instead. The signup saves your address and sends one confirmation; the price-drop note is still sent by hand, not by a scheduled job. There is no paywall and no signup wall, and a share link never needs an address.

## Results page states

Large saving (over $1,000 a month):

- Heading: "This is worth 15 minutes."
- Body: "The levers take $X off your bill every month, or $Y over a year. The Meterline rate is already counted as the last 20%. A short call is where we check these assumptions against your real traffic and set up the routing and caching rules properly."
- Button: "Book a 15 minute call", with "No signup. Bring the numbers you typed in."

Normal saving:

- Heading: "A real saving, no call needed."
- Body: "The levers take $X off your bill every month, or $Y over a year. Work down the list in the order shown. The model change is the one to test first, because it is the easiest to undo."

Small saving (under $50 a month or under 5% of the bill; the three checks run in this order):

- Under $1 a month: "There is nothing worth changing here." The body says every lever this tool prices is already in place and suggests watching the price table instead.
- Under 5% of spend: "Your setup is already close to the floor." The body gives the monthly saving and percentage, and explains that 5% is below the point where changing a model earns the risk of a quality drop.
- Otherwise under $50 a month: "A real saving, too small to act on." The body gives the percentage and monthly saving, and explains why $50 a month is the line for a model change.

All three small-saving states show the price-alert form: "Save this stack for a price alert", an email field, and "Keep me posted".

## Form intro

Heading: Tell us what you run.

Intro: Rough numbers are fine, and every field can be changed later. Add a line for each job you send to a model.

Below the form: Prices checked 2026-12-12. Your draft stays in this browser and is not sent anywhere until you ask for a report.

## Footer

Built by Meterline. The calculator runs in your browser and keeps your draft on your device.
