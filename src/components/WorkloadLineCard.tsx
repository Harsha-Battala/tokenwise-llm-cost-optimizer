"use client";

import { useId } from "react";

import { PRICING, TASK_LABELS, type ProviderId } from "@/lib/pricing";
import {
  QUALITY_LABELS,
  QUALITY_VALUES,
  TASK_VALUES,
  defaultModelFor,
  fieldKey,
  modelsFor,
  providerForModel,
  type WorkloadLineDraft,
} from "@/lib/schema";

interface Props {
  line: WorkloadLineDraft;
  index: number;
  canRemove: boolean;
  errors: Record<string, string>;
  onChange: (patch: Partial<WorkloadLineDraft>) => void;
  onRemove: () => void;
}

const fieldClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10";

const labelClass = "text-xs font-medium text-slate-600";

/** Marks a value the reader guessed rather than read. */
function InferredTag() {
  return (
    <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800">
      guessed
    </span>
  );
}

export default function WorkloadLineCard({
  line,
  index,
  canRemove,
  errors,
  onChange,
  onRemove,
}: Props) {
  const baseId = useId();
  const provider = providerForModel(line.currentModelId);
  const models = modelsFor(provider);

  function error(field: string): string | undefined {
    return errors[fieldKey(line.id, field)];
  }

  function guessed(field: string): boolean {
    return line.inferred?.includes(field) ?? false;
  }

  function describedBy(field: string): string | undefined {
    return error(field) ? `${baseId}-${field}-error` : undefined;
  }

  function changeProvider(next: ProviderId) {
    onChange({ currentModelId: defaultModelFor(next) });
  }

  return (
    <fieldset className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <legend className="px-2 text-sm font-semibold text-slate-900">
        Line {index + 1}
      </legend>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <label className={labelClass} htmlFor={`${baseId}-label`}>
            What is this line for?
            {guessed("label") && <InferredTag />}
          </label>
          <input
            id={`${baseId}-label`}
            name={fieldKey(line.id, "label")}
            className={fieldClass}
            value={line.label}
            onChange={(event) => onChange({ label: event.target.value })}
            placeholder="Support chat"
            maxLength={60}
            aria-invalid={Boolean(error("label"))}
            aria-describedby={describedBy("label")}
          />
          {error("label") && (
            <p id={`${baseId}-label-error`} role="alert" className="mt-1 text-xs text-rose-600">
              {error("label")}
            </p>
          )}
        </div>

        <div>
          <label className={labelClass} htmlFor={`${baseId}-task`}>
            Task type
            {guessed("task") && <InferredTag />}
          </label>
          <select
            id={`${baseId}-task`}
            name={fieldKey(line.id, "task")}
            className={fieldClass}
            value={line.task}
            onChange={(event) =>
              onChange({ task: event.target.value as WorkloadLineDraft["task"] })
            }
          >
            {TASK_VALUES.map((task) => (
              <option key={task} value={task}>
                {TASK_LABELS[task]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass} htmlFor={`${baseId}-quality`}>
            Quality needed
            {guessed("quality") && <InferredTag />}
          </label>
          <select
            id={`${baseId}-quality`}
            name={fieldKey(line.id, "quality")}
            className={fieldClass}
            value={line.quality}
            onChange={(event) =>
              onChange({
                quality: event.target.value as WorkloadLineDraft["quality"],
              })
            }
          >
            {QUALITY_VALUES.map((quality) => (
              <option key={quality} value={quality}>
                {QUALITY_LABELS[quality]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass} htmlFor={`${baseId}-provider`}>
            Provider
          </label>
          <select
            id={`${baseId}-provider`}
            name={fieldKey(line.id, "provider")}
            className={fieldClass}
            value={provider}
            onChange={(event) => changeProvider(event.target.value as ProviderId)}
          >
            {PRICING.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.name}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <label className={labelClass} htmlFor={`${baseId}-model`}>
            Model you use today
            {guessed("currentModelId") && <InferredTag />}
          </label>
          <select
            id={`${baseId}-model`}
            name={fieldKey(line.id, "currentModelId")}
            className={fieldClass}
            value={line.currentModelId}
            onChange={(event) => onChange({ currentModelId: event.target.value })}
          >
            {models.map((model) => (
              <option key={model.id} value={model.id}>
                {model.displayName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass} htmlFor={`${baseId}-requests`}>
            Requests per month
            {guessed("requestsPerMonth") && <InferredTag />}
          </label>
          <input
            id={`${baseId}-requests`}
            name={fieldKey(line.id, "requestsPerMonth")}
            className={fieldClass}
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            value={line.requestsPerMonth}
            onChange={(event) =>
              onChange({ requestsPerMonth: event.target.value })
            }
            aria-invalid={Boolean(error("requestsPerMonth"))}
            aria-describedby={describedBy("requestsPerMonth")}
          />
          {error("requestsPerMonth") && (
            <p
              id={`${baseId}-requestsPerMonth-error`}
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {error("requestsPerMonth")}
            </p>
          )}
        </div>

        <div>
          <label className={labelClass} htmlFor={`${baseId}-input`}>
            Input tokens per request
            {guessed("inputTokensPerRequest") && <InferredTag />}
          </label>
          <input
            id={`${baseId}-input`}
            name={fieldKey(line.id, "inputTokensPerRequest")}
            className={fieldClass}
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            value={line.inputTokensPerRequest}
            onChange={(event) =>
              onChange({ inputTokensPerRequest: event.target.value })
            }
            aria-invalid={Boolean(error("inputTokensPerRequest"))}
            aria-describedby={describedBy("inputTokensPerRequest")}
          />
          {error("inputTokensPerRequest") && (
            <p
              id={`${baseId}-inputTokensPerRequest-error`}
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {error("inputTokensPerRequest")}
            </p>
          )}
        </div>

        <div>
          <label className={labelClass} htmlFor={`${baseId}-output`}>
            Output tokens per request
            {guessed("outputTokensPerRequest") && <InferredTag />}
          </label>
          <input
            id={`${baseId}-output`}
            name={fieldKey(line.id, "outputTokensPerRequest")}
            className={fieldClass}
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            value={line.outputTokensPerRequest}
            onChange={(event) =>
              onChange({ outputTokensPerRequest: event.target.value })
            }
            aria-invalid={Boolean(error("outputTokensPerRequest"))}
            aria-describedby={describedBy("outputTokensPerRequest")}
          />
          {error("outputTokensPerRequest") && (
            <p
              id={`${baseId}-outputTokensPerRequest-error`}
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {error("outputTokensPerRequest")}
            </p>
          )}
        </div>

        <div>
          <label className={labelClass} htmlFor={`${baseId}-prefix`}>
            Repeated prefix (% of input)
            {guessed("repeatedPrefixPercent") && <InferredTag />}
          </label>
          <input
            id={`${baseId}-prefix`}
            name={fieldKey(line.id, "repeatedPrefixPercent")}
            className={fieldClass}
            type="number"
            inputMode="numeric"
            min={0}
            max={100}
            step={1}
            value={line.repeatedPrefixPercent}
            onChange={(event) =>
              onChange({ repeatedPrefixPercent: event.target.value })
            }
            aria-invalid={Boolean(error("repeatedPrefixPercent"))}
            aria-describedby={describedBy("repeatedPrefixPercent")}
          />
          {error("repeatedPrefixPercent") && (
            <p
              id={`${baseId}-repeatedPrefixPercent-error`}
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {error("repeatedPrefixPercent")}
            </p>
          )}
        </div>

        <div>
          <label className={labelClass} htmlFor={`${baseId}-batch`}>
            Can wait up to 24 hours (%)
            {guessed("batchablePercent") && <InferredTag />}
          </label>
          <input
            id={`${baseId}-batch`}
            name={fieldKey(line.id, "batchablePercent")}
            className={fieldClass}
            type="number"
            inputMode="numeric"
            min={0}
            max={100}
            step={1}
            value={line.batchablePercent}
            onChange={(event) =>
              onChange({ batchablePercent: event.target.value })
            }
            aria-invalid={Boolean(error("batchablePercent"))}
            aria-describedby={describedBy("batchablePercent")}
          />
          {error("batchablePercent") && (
            <p
              id={`${baseId}-batchablePercent-error`}
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {error("batchablePercent")}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={onRemove}
          disabled={!canRemove}
          className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Remove line
        </button>
      </div>
    </fieldset>
  );
}
