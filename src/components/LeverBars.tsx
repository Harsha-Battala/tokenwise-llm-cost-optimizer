import type { LeverSavings } from "@/lib/engine";
import { money, share } from "@/lib/format";

const LEVERS = [
  {
    key: "model",
    label: "Right-size the model",
    hint: "A cheaper model that still clears the bar, or routing the easy requests",
    bar: "bg-slate-900",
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

export default function LeverBars({ savings }: { savings: LeverSavings }) {
  const total = LEVERS.reduce((sum, lever) => sum + savings[lever.key], 0);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <ul className="flex flex-col gap-5">
        {LEVERS.map((lever) => {
          const value = savings[lever.key];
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
                  style={{ width: `${percent}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                {value > 0
                  ? `${percent}% of the saving. ${lever.hint}.`
                  : `Not counted for this plan. ${lever.hint}.`}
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
