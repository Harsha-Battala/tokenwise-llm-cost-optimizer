import type { LeverSavings } from "@/lib/engine";
import { money, share } from "@/lib/format";

const LEVERS = [
  {
    key: "downgrade",
    label: "Downgrade",
    hint: "The same work on a cheaper model that still clears the bar",
    bar: "bg-slate-900",
  },
  {
    key: "routing",
    label: "Routing",
    hint: "The easy requests sent to a smaller model while the rest stay put",
    bar: "bg-indigo-500",
  },
  {
    key: "caching",
    label: "Prompt caching",
    hint: "The repeated prefix billed as cache reads instead of fresh input",
    bar: "bg-emerald-500",
  },
  {
    key: "batch",
    label: "Batch pricing",
    hint: "The share of requests that can wait 24 hours",
    bar: "bg-amber-500",
  },
  {
    key: "meterline",
    label: "Meterline rate",
    hint: "The 20% committed-use discount, applied last",
    bar: "bg-sky-500",
  },
] as const;

interface Props {
  savings: LeverSavings;
  /** The model saving split by the plan each line took. */
  split: { downgrade: number; routing: number };
}

export default function LeverBars({ savings, split }: Props) {
  const values: Record<(typeof LEVERS)[number]["key"], number> = {
    downgrade: split.downgrade,
    routing: split.routing,
    caching: savings.caching,
    batch: savings.batch,
    meterline: savings.meterline,
  };

  const total = LEVERS.reduce((sum, lever) => sum + values[lever.key], 0);
  // Below half a cent the money renders as $0.00, so a percentage of it is
  // noise. Say that once instead of charting five empty bars.
  const counts = total >= 0.005;

  if (!counts) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <p className="text-sm leading-relaxed text-slate-600">
          No lever saves even a cent on this workload. The model choice is
          already near the floor for this token mix, there is no prefix worth
          caching, nothing can wait in a batch, and 20% off nothing is nothing.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <ul className="flex flex-col gap-5">
        {LEVERS.map((lever) => {
          const value = values[lever.key];
          const shown = value >= 0.005;
          const costsMore = value <= -0.005;
          const percent = share(value, total);
          return (
            <li key={lever.key}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm font-medium text-slate-900">
                  {lever.label}
                </span>
                <span className="shrink-0 text-sm text-slate-900 tabular-nums">
                  {money(value)}
                  <span className="text-slate-500"> /mo</span>
                </span>
              </div>
              <div
                className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100"
                aria-hidden="true"
              >
                <div
                  className={`h-full rounded-full ${lever.bar}`}
                  style={{ width: `${shown ? percent : 0}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                {shown
                  ? `${percent}% of the saving. ${lever.hint}.`
                  : costsMore
                    ? `${money(-value)} a month more at list price. The cache and batch prices below more than cover it.`
                    : `Adds nothing on these numbers. ${lever.hint}.`}
              </p>
            </li>
          );
        })}
      </ul>

      <div className="mt-6 flex items-baseline justify-between gap-3 border-t border-slate-200 pt-4">
        <span className="text-sm font-medium text-slate-700">
          Total, month one
        </span>
        <span className="text-base font-semibold text-slate-900 tabular-nums">
          {money(total)}
          <span className="text-sm font-normal text-slate-500"> /mo</span>
        </span>
      </div>
    </div>
  );
}
