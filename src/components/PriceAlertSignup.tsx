"use client";

import { useState } from "react";

export const ALERT_STORAGE_KEY = "tokenwise.price-alert.v1";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Price-drop signup for the honest low-savings state.
 *
 * The address stays in this browser for now. Day 5 replaces the save with the
 * lead table and the Resend confirmation, without changing this markup.
 */
export default function PriceAlertSignup() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = email.trim();

    if (!EMAIL.test(value)) {
      setError("That does not look like an email address.");
      return;
    }

    try {
      window.localStorage.setItem(
        ALERT_STORAGE_KEY,
        JSON.stringify({ email: value, requestedAt: new Date().toISOString() }),
      );
    } catch {
      // A blocked or full storage should not stop the offer from working.
    }

    setError(null);
    setSaved(true);
  }

  if (saved) {
    return (
      <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
        <p className="text-sm font-medium text-emerald-900">
          You are on the list for this stack.
        </p>
        <p className="mt-1 text-sm text-emerald-800">
          One email when a cheaper model clears the same quality bar. No
          newsletter.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5" noValidate>
      <label
        htmlFor="price-alert-email"
        className="text-xs font-medium text-slate-600"
      >
        Tell me when prices drop for this stack
      </label>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <input
          id="price-alert-email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@company.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (error) setError(null);
          }}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "price-alert-error" : undefined}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
        />
        <button
          type="submit"
          className="shrink-0 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
        >
          Notify me
        </button>
      </div>
      {error && (
        <p id="price-alert-error" role="alert" className="mt-1 text-xs text-rose-600">
          {error}
        </p>
      )}
      <p className="mt-2 text-xs leading-relaxed text-slate-500">
        One email per price change that affects this workload. The address is
        only used for that.
      </p>
    </form>
  );
}
