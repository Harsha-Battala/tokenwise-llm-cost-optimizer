"use client";

import { useRouter } from "next/navigation";
import { use, useRef, useState } from "react";
import { browser } from "react-dom";

import IntakeBox from "@/components/IntakeBox";
import WorkloadLineCard from "@/components/WorkloadLineCard";
import {
  MAX_LINES,
  collectErrors,
  createDraft,
  createDraftLine,
  providerForModel,
  workloadSchema,
  type WorkloadDraft,
  type WorkloadLineDraft,
} from "@/lib/schema";
import { clearDraft, loadDraft, saveDraft } from "@/lib/storage";

export default function NewWorkloadForm() {
  // The draft lives in local storage, so the prerendered render and the browser
  // render cannot match. Suspending on the server keeps the placeholder in the
  // static shell and lets the real draft appear once React is running.
  use(browser("The form needs a browser so it can read your saved draft."));

  const router = useRouter();
  const [draft, setDraft] = useState<WorkloadDraft>(
    () => loadDraft() ?? createDraft(),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const errorCount = Object.keys(errors).length;

  function commit(next: WorkloadDraft) {
    setDraft(next);
    saveDraft(next);
  }

  function updateLine(id: string, patch: Partial<WorkloadLineDraft>) {
    commit({
      ...draft,
      lines: draft.lines.map((line) => {
        if (line.id !== id) return line;

        // A field the person has now typed into is no longer a guess.
        const remaining = line.inferred?.filter((field) => !(field in patch));
        const next: WorkloadLineDraft = { ...line, ...patch };
        if (remaining) {
          if (remaining.length > 0) next.inferred = remaining;
          else delete next.inferred;
        }
        return next;
      }),
    });

    // A field that just changed should stop showing its old complaint.
    setErrors((current) => {
      const next = { ...current };
      for (const key of Object.keys(next)) {
        if (!key.startsWith(`${id}.`)) continue;
        const field = key.slice(id.length + 1);
        if (field in patch) delete next[key];
      }
      return next;
    });
  }

  function addLine() {
    if (draft.lines.length >= MAX_LINES) return;
    const last = draft.lines[draft.lines.length - 1];
    const next = last
      ? createDraftLine(providerForModel(last.currentModelId))
      : createDraftLine();
    commit({ ...draft, lines: [...draft.lines, next] });
  }

  function removeLine(id: string) {
    if (draft.lines.length === 1) return;
    commit({ ...draft, lines: draft.lines.filter((line) => line.id !== id) });
  }

  function startOver() {
    const next = createDraft();
    clearDraft();
    saveDraft(next);
    setDraft(next);
    setErrors({});
    setNotice(null);
  }

  /**
   * True when there is something in the form worth losing. The default line is
   * blank and single, so an untouched form can be replaced without asking.
   */
  function hasTypedContent(): boolean {
    return (
      draft.lines.length > 1 ||
      draft.lines.some((line) => line.label.trim().length > 0)
    );
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = workloadSchema.safeParse(draft);

    if (!parsed.success) {
      const fieldErrors = collectErrors(draft.lines, parsed.error.issues);
      setErrors(fieldErrors);

      // Send the cursor to the first field that needs fixing. The name carries
      // the line id, so this finds the right input even after a remove.
      const firstField = Object.keys(fieldErrors)[0];
      const target = firstField
        ? formRef.current?.querySelector<HTMLElement>(
            `[name="${firstField}"]`,
          )
        : null;

      if (target) {
        target.focus();
        target.scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }

    setErrors({});
    router.push("/results");
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="mt-8 flex flex-col gap-5"
      noValidate
    >
      <IntakeBox
        onExtracted={(lines, summary) => {
          if (
            hasTypedContent() &&
            !window.confirm(
              "Replace the lines already in the form with what the reader found?",
            )
          ) {
            return false;
          }
          commit({ version: 1, lines });
          setErrors({});
          setNotice(summary);
          return true;
        }}
      />

      {notice && (
        <p
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          {notice}
        </p>
      )}

      <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-wide text-slate-500">
        <span className="h-px flex-1 bg-slate-200" />
        or fill it in yourself
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      {errorCount > 0 && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {errorCount === 1
            ? "One field needs a fix before the report can run."
            : `${errorCount} fields need a fix before the report can run.`}
        </div>
      )}

      {draft.lines.map((line, index) => (
        <WorkloadLineCard
          key={line.id}
          line={line}
          index={index}
          canRemove={draft.lines.length > 1}
          errors={errors}
          onChange={(patch) => updateLine(line.id, patch)}
          onRemove={() => removeLine(line.id)}
        />
      ))}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={addLine}
          disabled={draft.lines.length >= MAX_LINES}
          className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition hover:border-slate-900 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Add another line
        </button>
        <span className="text-xs text-slate-500">
          {draft.lines.length} of {MAX_LINES} lines
        </span>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-4 border-t border-slate-200 pt-6">
        <button
          type="submit"
          className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
        >
          See what this costs
        </button>
        <button
          type="button"
          onClick={startOver}
          className="text-sm font-medium text-slate-500 transition hover:text-slate-900"
        >
          Clear and start over
        </button>
      </div>
    </form>
  );
}
