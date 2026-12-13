import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import ReportView from "@/components/ReportView";

export const metadata: Metadata = {
  title: "Your results",
  description:
    "What your LLM workload costs today, what the same work should cost, and which levers get it there.",
};

function ReportPlaceholder() {
  return (
    <div className="mt-8 flex flex-col gap-4" aria-hidden="true">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="h-28 rounded-2xl border border-slate-200 bg-white/70" />
        <div className="h-28 rounded-2xl border border-slate-200 bg-white/70" />
        <div className="h-28 rounded-2xl border border-slate-200 bg-white/70" />
      </div>
      <div className="h-44 rounded-2xl border border-slate-200 bg-white/70" />
      <p className="text-sm text-slate-500">Reading your saved workload.</p>
    </div>
  );
}

export default function ResultsPage() {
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
            Edit workload
          </Link>
        </nav>

        <header className="mt-6 flex flex-col gap-3">
          <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Your workload, priced.
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-slate-600">
            Every number below comes from the price table and the lines you
            entered. No model is asked to guess a cost.
          </p>
        </header>

        <Suspense fallback={<ReportPlaceholder />}>
          <ReportView />
        </Suspense>

        <footer className="mt-16 border-t border-slate-200 pt-6 text-xs text-slate-500">
          Built by Meterline. No login, no API keys, no data sold.
        </footer>
      </div>
    </main>
  );
}
