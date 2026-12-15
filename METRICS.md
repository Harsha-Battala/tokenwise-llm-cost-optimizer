# Metrics

## North Star

Qualified savings surfaced per week: the total monthly savings across all reports that both showed more than $1,000 a month and ended with an email address.

Daily active users is the wrong metric. This is a tool someone uses two or three times a year, at the moment a bill surprises them. A high DAU number would only mean people are coming back because they do not trust the first answer.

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
- `assumptions_opened` when a reader expands the assumptions or opens a price source. The first engineer I spoke to said he would check eval parity, latency and data retention before believing any savings claim, so a report nobody checks is a report nobody believes.
- `email_submitted` with the report id.
- `call_clicked` with the savings band.

The savings band is enough to answer every question above without storing a company's spend next to their email.

One of those five is real today and four are not. A saved report is a row in `reports`, so every share is counted without a script, and an address submitted on a report is a `leads` row carrying that report id. The page-level events need a script and a privacy line before they go on, and the tool runs none, so a workload that is priced and never saved leaves no trace. That is deliberate for this build: the two numbers that matter most, shares and addresses, are already in the database.

## What would change my mind

- After 500 reports, fewer than 10% show more than $1,000 a month. That means the engine is finding small change, and the product is aimed at the wrong size of team.
- Email capture stays under 5% after the results page has been through two rounds of copy changes. That means people do not believe the number, and no amount of traffic fixes it.
- Thirty high-savings reports produce zero calls. That means the call to action is wrong, or the savings are real but the buyer does not care.
- More than 40% of reports end in "already efficient". That is either an honest market signal that most teams are fine, or the engine is too conservative. I would compare a sample by hand before deciding which.

One number would not change my mind: total visitors. Traffic without completed reports is noise.
