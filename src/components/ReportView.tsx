"use client";

import Link from "next/link";
import { use } from "react";
import { browser } from "react-dom";

import LeverBars from "@/components/LeverBars";
import LineBreakdown from "@/components/LineBreakdown";
import PriceAlertSignup from "@/components/PriceAlertSignup";
import {
  analyseWorkload,
  classifySavings,
  rankModelOptions,
  splitModelSavings,
} from "@/lib/engine";
import { count, money } from "@/lib/format";
import { PRICING_CHECKED_ON } from "@/lib/pricing";
import { toWorkloadLines, workloadSchema } from "@/lib/schema";
import { loadDraft } from "@/lib/storage";

/**
 * Meterline is the company from the brief, so the booking link is a stand-in.
 * It lives in one place so it can be swapped without touching the copy.
 */
const BOOKING_URL = "https://cal.com/meterline/15min";

const SOURCES_URL =
  "https://github.com/Harsha-Battala/tokenwise-llm-cost-optimizer/blob/main/PRICING_SOURCES.md";

function EmptyReport() {
  return (
    <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-lg font-semibold text-slate-900">
        There is no workload to price yet.
      </h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
        The report is built from the lines you enter, and the draft is kept in
        this browser. Start with one line and add more if you need them.
      </p>
      <Link
        href="/new"
        className="mt-5 inline-block rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
      >
        Run my workload
      </Link>
    </div>
  );
}

export default function ReportView() {
  // The workload is read from local storage, so the server has nothing to
  // render. The page shows a placeholder and this component takes over.
  use(browser("The report needs a browser so it can read your saved workload."));

  const draft = loadDraft();
  const parsed = draft ? workloadSchema.safeParse(draft) : null;

  if (!parsed || !parsed.success) return <EmptyReport />;

  const lines = toWorkloadLines(parsed.data);
  const byId = new Map(lines.map((line) => [line.id, line]));
  const report = analyseWorkload(lines);
  const verdict = classifySavings(
    report.totals.totalSavings,
    report.totals.currentCost,
  );

  const monthlySaving = report.totals.totalSavings;
  const annualSaving = monthlySaving * 12;
  const savingShare =
    report.totals.currentCost > 0
      ? monthlySaving / report.totals.currentCost
      : 0;
  const savingPercent = Math.round(savingShare * 100);
  const totalRequests = lines.reduce(
    (sum, line) => sum + line.requestsPerMonth,
    0,
  );

  return (
    <div className="mt-8 flex flex-col gap-12">
      <section aria-label="Headline numbers">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              You spend today
            </p>
            <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
              {money(report.totals.currentCost)}
              <span className="text-base font-normal text-slate-500"> /mo</span>
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Same work, optimised
            </p>
            <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
              {money(report.totals.finalCost)}
              <span className="text-base font-normal text-slate-500"> /mo</span>
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-emerald-800">
              Saved over a year
            </p>
            <p className="mt-2 text-3xl font-semibold tracking-tight text-emerald-900 tabular-nums">
              {money(annualSaving)}
            </p>
            <p className="mt-1 text-xs text-emerald-800 tabular-nums">
              {money(monthlySaving)} a month
            </p>
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-500 tabular-nums">
          {lines.length} {lines.length === 1 ? "line" : "lines"} ·{" "}
          {count(totalRequests)}{" "}
          {totalRequests === 1 ? "request" : "requests"} a month · prices from{" "}
          <span className="whitespace-nowrap">{PRICING_CHECKED_ON}</span>
        </p>
      </section>

      {verdict === "high" && (
        <section
          aria-labelledby="verdict"
          className="rounded-2xl bg-slate-900 p-6 text-white shadow-sm sm:p-8"
        >
          <h2
            id="verdict"
            className="text-xl font-semibold tracking-tight sm:text-2xl"
          >
            This is worth 15 minutes.
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-200">
            The levers take {money(monthlySaving)} off your bill every month, or{" "}
            {money(annualSaving)} over a year. The Meterline rate is already
            counted as the last 20%. A short call is where we check these
            assumptions against your real traffic and set up the routing and
            caching rules properly.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <a
              href={BOOKING_URL}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
            >
              Book a 15 minute call
            </a>
            <span className="text-xs text-slate-300">
              No signup. Bring the numbers you typed in.
            </span>
          </div>
        </section>
      )}

      {verdict === "normal" && (
        <section
          aria-labelledby="verdict"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <h2
            id="verdict"
            className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl"
          >
            A real saving, no call needed.
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
            The levers take {money(monthlySaving)} off your bill every month, or{" "}
            {money(annualSaving)} over a year. Work down the list in the order
            shown. The model change is the one to test first, because it is the
            easiest to undo.
          </p>
        </section>
      )}

      {verdict === "efficient" && (
        <section
          aria-labelledby="verdict"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <h2
            id="verdict"
            className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl"
          >
            {monthlySaving < 1
              ? "There is nothing worth changing here."
              : savingShare < 0.05
                ? "Your setup is already close to the floor."
                : "A real saving, too small to act on."}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
            {monthlySaving < 0.005
              ? "Every lever this tool prices is already in place for the numbers you entered. The honest answer is to leave the setup alone, and watch the price table instead."
              : monthlySaving < 1
                ? `The levers find ${money(monthlySaving)} a month here, ${savingPercent}% of this bill, but under the $1 a month where a model change earns the time it takes. The size, not the percentage, is the reason to leave it alone.`
                : savingShare < 0.05
                  ? `The levers find ${money(monthlySaving)} a month here, which is ${savingPercent}% of what you spend. That is under the 5% where changing a model earns the risk of a quality drop, so the lever left is price.`
                  : `The levers cut ${savingPercent}% of your bill, which is ${money(monthlySaving)} a month. That is under the $50 a month where a change of model earns its risk, so the lever left is price.`}
          </p>
          <PriceAlertSignup />
        </section>
      )}

      <section aria-labelledby="levers">
        <h2
          id="levers"
          className="text-xl font-semibold tracking-tight text-slate-900"
        >
          Where the saving comes from
        </h2>
        {monthlySaving >= 0.005 && (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            The model lever is a downgrade or a routing split, never both. Each
            stage is priced after the one before it, so the bars add up to the
            total. No dollar is counted twice. The saving is an estimate until
            you test it: run the recommended option on a sample of real traffic
            and compare the output against what you use today before switching
            everything over.
          </p>
        )}
        <div className="mt-4">
          <LeverBars
            savings={report.totals.savings}
            split={splitModelSavings(report.lines)}
          />
        </div>
      </section>

      <section aria-labelledby="lines">
        <h2
          id="lines"
          className="text-xl font-semibold tracking-tight text-slate-900"
        >
          Line by line
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          The options under each line are the cheapest models that clear the
          quality bar you set, priced on the same terms as the plan.
        </p>
        <div className="mt-4 flex flex-col gap-5">
          {report.lines.map((result) => {
            const line = byId.get(result.lineId);
            if (!line) return null;
            return (
              <LineBreakdown
                key={result.lineId}
                result={result}
                line={line}
                options={rankModelOptions(line)}
                routingShare={report.options.routingEasyShare}
              />
            );
          })}
        </div>
      </section>

      <section aria-labelledby="assumptions">
        <h2
          id="assumptions"
          className="text-xl font-semibold tracking-tight text-slate-900"
        >
          What this assumes
        </h2>
        <ul className="mt-4 flex max-w-2xl flex-col gap-2 text-sm leading-relaxed text-slate-600">
          <li>
            Cache hits land on {Math.round(report.options.cacheHitRate * 100)}%
            of the repeating prefix you entered. A miss is billed as a cache
            write, never as free.
          </li>
          <li>
            Routing sends {Math.round(report.options.routingEasyShare * 100)}%
            of the requests you marked easy to the smaller model, and the rest
            stay on the model you use today.
          </li>
          <li>
            Batch applies only to the share that can wait 24 hours, at each
            provider&apos;s published batch rate.
          </li>
          <li>
            Where a provider does not document that batch pricing stacks with
            caching, the two are priced as alternatives for the same tokens and
            the plan takes whichever is cheaper. Only Anthropic documents
            stacking, so only Anthropic lines count both.
          </li>
          <li>
            The Meterline rate is a flat{" "}
            {Math.round(report.options.meterlineDiscount * 100)}% off what is
            left after the first three levers.
          </li>
          <li>
            Rates come from the provider pages, checked{" "}
            <span className="whitespace-nowrap">{PRICING_CHECKED_ON}</span>.
            Long-context surcharges above 200K tokens are not modelled.
          </li>
        </ul>
        <a
          href={SOURCES_URL}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-block text-sm font-medium text-slate-900 underline decoration-slate-300 underline-offset-4 transition hover:decoration-slate-900"
        >
          Every rate and the page it came from
        </a>
      </section>
    </div>
  );
}
