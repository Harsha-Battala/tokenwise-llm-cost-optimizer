const levers = [
  {
    title: "Right-size the model",
    body: "See which cheaper models still clear your quality bar for each task type, backed by public benchmarks.",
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
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-20 px-6 py-20 sm:py-28">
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
            shows what your LLM workload should cost â€” and exactly which levers
            get you there.
          </p>

          <p className="max-w-2xl rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
            <strong className="font-medium text-slate-900">
              Work in progress:
            </strong>{" "}
            the cost engine and workload intake are being built this week. The
            deployed skeleton is live so the pipeline is proven end to end.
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
      </div>
    </main>
  );
}

