import Link from "next/link";

import { PRICING_CHECKED_ON } from "@/lib/pricing";

const levers = [
  {
    title: "Right-size the model",
    body: "See which cheaper models still clear your quality bar, with every tier traced to the provider's docs and every price to its pricing page.",
  },
  {
    title: "Find the missing levers",
    body: "Prompt caching, batch pricing and routing, priced with each provider's real rates instead of rules of thumb.",
  },
  {
    title: "Trust the number",
    body: "Deterministic math, visible assumptions and a source link for every price. No invented savings.",
  },
];

export default function Home() {
  return (
    <main className="flex-1">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-16 px-6 py-20 sm:py-28">
        <header className="flex flex-col gap-6">
          <div className="flex items-center gap-2 text-sm font-medium tracking-tight">
            <span
              aria-hidden="true"
              className="inline-block size-2.5 rounded-full bg-emerald-500"
            />
            <span>TokenWise</span>
          </div>

          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
            Make every token count.
          </h1>

          <p className="max-w-2xl text-lg leading-relaxed text-slate-600 sm:text-xl">
            Most teams pick one model at launch and never revisit it. TokenWise
            shows what your LLM workload should cost, and which levers get you
            there.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/new"
              className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Run my workload
            </Link>
            <a
              href="#what-it-does"
              className="text-sm font-medium text-slate-600 underline decoration-slate-300 underline-offset-4 transition hover:text-slate-900 hover:decoration-slate-900"
            >
              See how the math works
            </a>
          </div>

          <p className="text-xs text-slate-500">
            No login, no API keys. Describe the workload in a sentence, or type
            the numbers. Prices checked {PRICING_CHECKED_ON}.
          </p>
        </header>

        <section aria-labelledby="what-it-does" className="flex flex-col gap-8">
          <h2
            id="what-it-does"
            className="text-sm font-semibold uppercase tracking-widest text-slate-500"
          >
            What it does
          </h2>

          <ul className="grid gap-6 sm:grid-cols-3">
            {levers.map((lever) => (
              <li
                key={lever.title}
                className="rounded-xl border border-slate-200 bg-white p-6"
              >
                <h3 className="text-base font-semibold">{lever.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {lever.body}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="social-proof"
          className="rounded-xl border border-slate-200 bg-white p-5"
        >
          <h2
            id="social-proof"
            className="text-xs font-semibold uppercase tracking-widest text-slate-500"
          >
            Social proof (mocked sample)
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            Built for teams spending $500 to $50,000 a month on LLM APIs.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Placeholder copy, not real customer data.
          </p>
        </section>

        <footer className="border-t border-slate-200 pt-6 text-xs text-slate-500">
          Built by Meterline. The calculator runs in your browser and keeps your
          draft on your device.
        </footer>
      </div>
    </main>
  );
}
