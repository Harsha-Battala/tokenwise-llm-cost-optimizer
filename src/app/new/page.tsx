import Link from "next/link";
import { Suspense } from "react";

import NewWorkloadForm from "@/components/NewWorkloadForm";
import { PRICING_CHECKED_ON } from "@/lib/pricing";

function FormPlaceholder() {
  return (
    <div className="mt-8 flex flex-col gap-5">
      <div className="h-80 rounded-2xl border border-slate-200 bg-white/70" />
      <div className="h-11 w-44 rounded-xl bg-slate-200/70" />
      <p className="text-sm text-slate-500">Loading your saved draft.</p>
    </div>
  );
}

export default function NewWorkloadPage() {
  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-5xl px-6 py-12 sm:py-16">
        <Link
          href="/"
          className="text-sm font-medium text-slate-500 transition hover:text-slate-900"
        >
          TokenWise
        </Link>

        <header className="mt-6 flex flex-col gap-3">
          <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Tell us what you run.
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-slate-600">
            Rough numbers are fine, and every field can be changed later. Add a
            line for each job you send to a model.
          </p>
        </header>

        <Suspense fallback={<FormPlaceholder />}>
          <NewWorkloadForm />
        </Suspense>

        <p className="mt-8 text-xs leading-relaxed text-slate-500">
          Prices checked {PRICING_CHECKED_ON}. Your draft stays in this browser
          and is not sent anywhere until you ask for a report.
        </p>
      </div>
    </main>
  );
}
