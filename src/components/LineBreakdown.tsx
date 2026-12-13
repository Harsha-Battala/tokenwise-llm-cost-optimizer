import type { LineResult, RankedOption, WorkloadLine } from "@/lib/engine";
import { count, money, share } from "@/lib/format";
import {
  TASK_LABELS,
  TIER_LABELS,
  TIER_TRADEOFFS,
  getModel,
} from "@/lib/pricing";

interface Props {
  result: LineResult;
  line: WorkloadLine;
  options: RankedOption[];
  routingShare: number;
}

export default function LineBreakdown({
  result,
  line,
  options,
  routingShare,
}: Props) {
  const current = getModel(result.currentModelId);
  const chosen = getModel(result.chosenModelId);
  const easy = result.easyModelId ? getModel(result.easyModelId) : null;
  const savedPercent = share(result.totalSavings, result.currentCost);
  const reason =
    result.notes[0] ??
    "This line is already on the cheapest model that meets its quality bar, so the saving comes from the levers above.";

  const headingId = `line-${result.lineId}`;

  return (
    <article
      aria-labelledby={headingId}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 id={headingId} className="text-base font-semibold text-slate-900">
            {result.label}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            {TASK_LABELS[line.task]} · {count(line.requestsPerMonth)}{" "}
            {line.requestsPerMonth === 1 ? "request" : "requests"} a month
          </p>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 tabular-nums">
          Saves {money(result.totalSavings)}/mo
        </span>
      </div>

      <div className="mt-5 grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500">
            Today
          </p>
          <p className="mt-1 text-sm font-medium text-slate-900">
            {current.displayName}
          </p>
          <p className="text-sm text-slate-600 tabular-nums">
            {money(result.currentCost)}/mo
          </p>
        </div>

        <div aria-hidden="true" className="hidden text-slate-500 sm:block">
          →
        </div>

        <div className="border-t border-slate-200 pt-4 sm:border-0 sm:pt-0">
          <p className="text-xs uppercase tracking-wide text-slate-500">
            Recommended
          </p>
          <p className="mt-1 text-sm font-medium text-slate-900">
            {easy
              ? `${easy.displayName}, for most requests`
              : chosen.displayName}
          </p>
          <p className="text-sm text-slate-600 tabular-nums">
            {money(result.finalCost)}/mo
          </p>
          {easy && (
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              {Math.round(routingShare * 100)}% of requests move here; the rest
              stay on {current.displayName}.
            </p>
          )}
        </div>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-slate-700">{reason}</p>

      {result.notes.length > 1 && (
        <ul className="mt-3 flex flex-col gap-1.5">
          {result.notes.slice(1).map((note) => (
            <li
              key={note}
              className="text-xs leading-relaxed text-slate-500 before:mr-1.5 before:content-['·']"
            >
              {note}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 border-t border-slate-200 pt-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Top {options.length} model options
          </h4>
          <span className="text-xs text-slate-500">
            priced at the cheapest allowed mix of cache, batch and the
            Meterline rate
          </span>
        </div>

        {result.easyModelId !== null && (
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            This line is split across two models, so each option below is priced
            as if one model handled every request. None of them is the plan you
            see above, and that is the point of routing.
          </p>
        )}

        <ol className="mt-3 flex flex-col divide-y divide-slate-100">
          {options.map((option, index) => {
            const model = getModel(option.modelId);
            const routed = result.easyModelId !== null;
            // A routed plan is a mix of two models, so no single model row is
            // "in your plan" at the plan price.
            const inPlan =
              !routed && option.modelId === result.chosenModelId;

            return (
              <li
                key={option.modelId}
                className="flex flex-col gap-1 py-3 first:pt-1 last:pb-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900">
                    <span className="mr-1.5 text-slate-500 tabular-nums">
                      {index + 1}.
                    </span>
                    {model.displayName}
                    <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-normal text-slate-600">
                      {TIER_LABELS[option.tier]}
                    </span>
                    {inPlan && (
                      <span className="ml-2 rounded-full bg-slate-900 px-2 py-0.5 text-xs font-normal text-white">
                        In your plan
                      </span>
                    )}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    {TIER_TRADEOFFS[option.tier]}
                    {!model.caching &&
                      " No published caching price, so the cache lever is out for this one."}
                  </p>
                  {!routed && option.monthlyCost > result.finalCost + 0.005 && (
                    <p className="mt-1 text-xs text-slate-500 tabular-nums">
                      {money(option.monthlyCost - result.finalCost)}/mo more than
                      the plan.
                    </p>
                  )}
                </div>
                <p className="shrink-0 text-sm font-medium text-slate-900 tabular-nums sm:text-right">
                  {money(option.monthlyCost)}
                  <span className="font-normal text-slate-500">/mo</span>
                </p>
              </li>
            );
          })}
        </ol>
      </div>

      <p className="mt-4 text-xs text-slate-500 tabular-nums">
        {savedPercent}% off this line. The figure includes the Meterline rate at
        the end.
      </p>
    </article>
  );
}
