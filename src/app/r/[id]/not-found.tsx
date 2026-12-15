import Link from "next/link";

/**
 * An id that is not in the table, or is not the right shape.
 *
 * This is the one page on the site that is not selling anything, so it says what
 * happened and offers the two useful exits.
 */
export default function ReportNotFound() {
  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-4xl px-6 py-12 sm:py-16">
        <Link
          href="/"
          className="text-sm font-medium text-slate-500 transition hover:text-slate-900"
        >
          TokenWise
        </Link>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight">
          There is no report at this link.
        </h1>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-600">
          The address may have a character missing. A saved report lives at a
          22-character id, and the tool never deletes one, so a complete link
          should still open.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/new"
            className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Price a workload
          </Link>
          <Link
            href="/"
            className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:border-slate-900"
          >
            Back to the start
          </Link>
        </div>
      </div>
    </main>
  );
}
