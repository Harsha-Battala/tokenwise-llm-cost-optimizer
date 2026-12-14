"use client";

import { useState } from "react";

import {
  MAX_INTAKE_CHARS,
  extractionSummary,
  toDraftLines,
  type IntakeLine,
} from "@/lib/intake";
import type { WorkloadLineDraft } from "@/lib/schema";

interface Props {
  /**
   * Returns false when the person declined to replace what they had, so the
   * pasted text stays in the box and can be sent again.
   */
  onExtracted: (lines: WorkloadLineDraft[], summary: string) => boolean;
}

type Status = "idle" | "reading" | "failed";

export default function IntakeBox({ onExtracted }: Props) {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);

  const reading = status === "reading";
  const tooLong = text.length > MAX_INTAKE_CHARS;
  const canRead = text.trim().length > 0 && !reading && !tooLong;

  async function read() {
    if (!canRead) return;

    setStatus("reading");
    setMessage(null);

    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      const body = (await response.json()) as
        | { ok: true; lines: IntakeLine[] }
        | { ok: false; message: string };

      if (!response.ok || !body.ok) {
        setStatus("failed");
        setMessage(
          "message" in body
            ? body.message
            : "The reader is not answering. Fill the form in below.",
        );
        return;
      }

      const lines = toDraftLines({ lines: body.lines });
      setStatus("idle");
      if (onExtracted(lines, extractionSummary(lines))) setText("");
    } catch {
      setStatus("failed");
      setMessage(
        "Could not reach the reader. Check the connection, or fill the form in below.",
      );
    }
  }

  return (
    <section
      aria-labelledby="intake-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <h2 id="intake-heading" className="text-sm font-semibold text-slate-900">
        Describe it in plain English
      </h2>
      <p className="mt-1 text-sm leading-relaxed text-slate-600">
        Paste what you run, or write it yourself. The reader only fills the
        fields: you review every one of them before anything is priced.
      </p>

      <label htmlFor="intake-text" className="sr-only">
        Describe your LLM workload
      </label>
      <textarea
        id="intake-text"
        className="mt-3 min-h-28 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
        value={text}
        maxLength={MAX_INTAKE_CHARS + 1}
        onChange={(event) => setText(event.target.value)}
        placeholder="We run a support bot on Sonnet, about 40k chats a month with a long system prompt, plus a nightly job that tags 200k tickets."
        aria-describedby="intake-count"
        aria-invalid={tooLong}
      />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p
          id="intake-count"
          className={`text-xs ${tooLong ? "text-rose-600" : "text-slate-500"}`}
        >
          {text.length.toLocaleString("en-US")} of{" "}
          {MAX_INTAKE_CHARS.toLocaleString("en-US")} characters
        </p>
        <button
          type="button"
          onClick={read}
          disabled={!canRead}
          className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {reading ? "Reading…" : "Read this and fill the form"}
        </button>
      </div>

      {reading && (
        <p role="status" className="mt-3 text-sm text-slate-500">
          Reading your description. One call, capped at a few hundred tokens.
        </p>
      )}

      {message && status === "failed" && (
        <p
          role="alert"
          className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          {message}
        </p>
      )}

      <p className="mt-3 text-xs leading-relaxed text-slate-500">
        The reader is a cheap model and it never calculates savings. Your
        description is sent to Google&apos;s Gemini API to be read, and TokenWise
        does not keep it. If the call fails, times out, or the daily allowance is
        used up, the form below still works.
      </p>
    </section>
  );
}
