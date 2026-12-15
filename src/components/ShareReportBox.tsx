"use client";

import { useState } from "react";

import type { Workload } from "@/lib/schema";

/**
 * Save this report and get a link anyone can open.
 *
 * The link is created on demand, not on page load, so a browser full of drafts
 * does not fill the table. The address field is for people who want the link in
 * their inbox; the link itself never needs an email.
 */
export default function ShareReportBox({ workload }: { workload: Workload }) {
  const [link, setLink] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function createLink(): Promise<string | null> {
    const response = await fetch("/api/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(workload),
    });
    const payload = (await response.json()) as {
      ok?: boolean;
      id?: string;
      message?: string;
    };

    if (!response.ok || !payload.ok || !payload.id) {
      setError(payload.message ?? "The link could not be created. Try again.");
      return null;
    }

    const url = `${window.location.origin}/r/${payload.id}`;
    setLink(url);
    return url;
  }

  async function handleShare() {
    setError(null);
    setMessage(null);
    setBusy(true);
    try {
      const url = link ?? (await createLink());
      if (url) setMessage("Anyone with this link can open the report. It has a random address.");
    } finally {
      setBusy(false);
    }
  }

  async function handleCopy() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Copy did not work. Select the link and copy it by hand.");
    }
  }

  async function handleEmail(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setBusy(true);

    try {
      const url = link ?? (await createLink());
      if (!url) return;

      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          kind: "report",
          reportId: url.split("/r/")[1],
        }),
      });
      const payload = (await response.json()) as {
        ok?: boolean;
        message?: string;
      };

      if (!response.ok || !payload.ok) {
        setError(payload.message ?? "The email did not go out.");
        return;
      }

      setMessage("Sent. The link is in your inbox, and the address is not in the report.");
      setEmail("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      aria-labelledby="share"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <h2 id="share" className="text-xl font-semibold tracking-tight text-slate-900">
        Keep it, or send it to someone
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
        The saved copy keeps the numbers you entered and the saving. It never
        keeps your email. The address is random, so the link is not listed or
        findable by guessing.
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleShare}
          disabled={busy}
          className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {link ? "Link ready" : busy ? "Saving…" : "Create a share link"}
        </button>

        {link && (
          <>
            <code className="max-w-full overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
              {link}
            </code>
            <button
              type="button"
              onClick={handleCopy}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 transition hover:border-slate-900"
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </>
        )}
      </div>

      <form onSubmit={handleEmail} className="mt-5 flex flex-col gap-3 sm:flex-row">
        <label htmlFor="share-email" className="sr-only">
          Email address for the report link
        </label>
        <input
          id="share-email"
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
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition hover:border-slate-900 disabled:cursor-not-allowed disabled:text-slate-400"
        >
          Email me the link
        </button>
      </form>

      <p className="mt-2 text-xs text-slate-500">
        One email, sent by Resend. The link is the only thing in it.
      </p>

      {message && (
        <p role="status" className="mt-3 text-sm text-emerald-700">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-rose-600">
          {error}
        </p>
      )}
    </section>
  );
}
