"use client";

import { useState } from "react";

/**
 * Price-drop signup for the honest low-savings state.
 *
 * The address goes to the lead table on the server and gets a confirmation.
 * Nothing is scheduled: the alert itself is a manual note when a price actually
 * changes, and the copy says that instead of implying automation that does not
 * exist.
 */
export default function PriceAlertSignup() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setBusy(true);

    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, kind: "price-alert" }),
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        message?: string;
      };

      if (!response.ok || !payload.ok) {
        setError(payload.message ?? "That did not work. Try again in a minute.");
        return;
      }

      setSaved(true);
      setEmail("");
    } catch {
      setError("The network did not answer. Try again in a minute.");
    } finally {
      setBusy(false);
    }
  }

  if (saved) {
    return (
      <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
        <p className="text-sm font-medium text-emerald-900">You are on the list.</p>
        <p className="mt-1 text-sm text-emerald-800">
          A confirmation is on its way. One email if a price for this kind of
          workload drops, and only about that.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5">
      <label
        htmlFor="price-alert-email"
        className="block text-sm font-medium text-slate-900"
      >
        Save this stack for a price alert
      </label>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <input
          id="price-alert-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@company.com"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-900 sm:max-w-xs"
        />
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {busy ? "Saving…" : "Keep me posted"}
        </button>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-slate-500">
        The address is stored with the alert, never in the public report. One
        email when something changes, and nothing else.
      </p>
      {error && (
        <p role="alert" className="mt-2 text-sm text-rose-600">
          {error}
        </p>
      )}
    </form>
  );
}
