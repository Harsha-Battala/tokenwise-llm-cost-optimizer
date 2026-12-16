# Metrics

## North Star

Qualified savings surfaced per week: the total monthly savings across all reports that both showed more than $1,000 a month and ended with an email address.

Daily active users is the wrong metric. This is a tool someone uses two or three times a year, when a bill surprises them; a high DAU would only mean people distrust the first answer.

Qualified savings connects the thing the product does (find real money) to the thing the business needs (a reason to book a call). A thousand reports that each save $20 is a worse week than thirty reports that each save $4,000.

## Input metrics

1. Report completion rate: started form to results shown. If this is low, the form asks for too much or the fields are unclear.
2. Email capture rate on the results page. This is the honest test of whether the report was worth reading. Under 5% means the number is not credible or not large enough.
3. Share of reports showing more than $1,000 a month in savings. This measures whether we are reaching the right workloads, not just whether the math works.
4. Share rate, as a secondary signal. Someone who sends the link to a colleague has already decided it is useful.

## What to instrument first

Five events, no personal data:

- `form_started` with the entry point (manual or plain English).
- `report_shown` with the savings band, not the exact figure.
- `assumptions_opened` when a reader expands the assumptions or opens a price source. The first engineer I spoke to checks eval parity, latency and data retention before believing a savings claim, so a report nobody checks is a report nobody believes.
- `email_submitted` with the report id.
- `call_clicked` with the savings band.

The band answers every question above without storing spend next to an email.

Only shares and addresses are measured today: a saved report is a `reports` row, and an address is a `leads` row with that report id. The page events need a script and privacy line, so a priced workload that is never saved leaves no trace.

## What would change my mind

- After 500 reports, fewer than 10% show over $1,000 a month. That means the engine is finding small change, and the product is aimed at the wrong team.
- Email capture stays under 5% after two rounds of results-page copy changes. People do not believe the number, and traffic will not fix that.
- Thirty high-savings reports produce zero calls. Either the call to action is wrong, or the savings are real and the buyer does not care.
- More than 40% of reports end "already efficient". That is either an honest market signal, or the engine is too conservative; I would check a sample by hand.

One number would not change my mind: total visitors. Traffic without completed reports is noise.
