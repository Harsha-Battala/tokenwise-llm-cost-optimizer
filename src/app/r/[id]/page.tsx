import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import ReportBody from "@/components/ReportBody";
import { readReport } from "@/lib/reports";

export const metadata: Metadata = {
  title: "A saved TokenWise report",
  description:
    "What an LLM workload costs today, what the same work should cost, and which levers get it there.",
  robots: { index: false, follow: false },
};

/**
 * A shared report is read per request, from an id the build cannot know. Cache
 * Components wants every route to prerender an instant shell; this one is
 * deferred to request time instead, because its only job is the fetch.
 *
 * The not-found page below is what an unknown id renders. The status stays 200
 * because the shell is already streaming by the time the id is known; the page
 * says not found and is marked noindex, which is the honest part a reader sees.
 */
export const instant = false;

export default async function SharedReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let workload: Awaited<ReturnType<typeof readReport>> = null;
  let unavailable = false;

  try {
    workload = await readReport(id);
  } catch (error) {
    unavailable = true;
    console.warn(
      `shared report read failed: ${error instanceof Error ? error.message : "unknown"}`,
    );
  }

  if (unavailable) {
    return (
      <main className="flex-1">
        <div className="mx-auto w-full max-w-4xl px-6 py-12 sm:py-16">
          <Link href="/" className="text-sm font-medium text-slate-500 hover:text-slate-900">
            TokenWise
          </Link>
          <h1 className="mt-6 text-3xl font-semibold tracking-tight">
            This report cannot be read right now.
          </h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-600">
            The store did not answer. The link is probably fine, so try again in
            a minute. You can also price the workload again from the start.
          </p>
          <Link
            href="/new"
            className="mt-6 inline-block rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Price a workload
          </Link>
        </div>
      </main>
    );
  }

  if (!workload) notFound();

  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-4xl px-6 py-12 sm:py-16">
        <nav className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="text-sm font-medium text-slate-500 transition hover:text-slate-900"
          >
            TokenWise
          </Link>
          <Link
            href="/new"
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 transition hover:border-slate-900"
          >
            Price your own
          </Link>
        </nav>

        <header className="mt-6 flex flex-col gap-3">
          <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            A shared report.
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-slate-600">
            These are the numbers someone entered, priced with the current table.
            The page recomputes them on every open, so it cannot show a price the
            tool would not produce today.
          </p>
        </header>

        <ReportBody workload={workload} />

        <footer className="mt-16 border-t border-slate-200 pt-6 text-xs text-slate-500">
          Built by Meterline. No login, no API keys, no data sold.
        </footer>
      </div>
    </main>
  );
}
