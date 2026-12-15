"use client";

import Link from "next/link";
import { use } from "react";
import { browser } from "react-dom";

import ReportBody from "@/components/ReportBody";
import ShareReportBox from "@/components/ShareReportBox";
import { workloadSchema } from "@/lib/schema";
import { loadDraft } from "@/lib/storage";

function EmptyReport() {
  return (
    <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-lg font-semibold text-slate-900">
        There is no workload to price yet.
      </h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
        The report is built from the lines you enter, and the draft is kept in
        this browser. Start with one line and add more if you need them.
      </p>
      <Link
        href="/new"
        className="mt-5 inline-block rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
      >
        Run my workload
      </Link>
    </div>
  );
}

/**
 * The results page.
 *
 * The workload is read from local storage, so the server has nothing to render
 * and this component takes over once the browser is available. Everything it
 * shows comes from ReportBody, the same component a shared report uses.
 */
export default function ReportView() {
  use(browser("The report needs a browser so it can read your saved workload."));

  const draft = loadDraft();
  const parsed = draft ? workloadSchema.safeParse(draft) : null;

  if (!parsed || !parsed.success) return <EmptyReport />;

  return (
    <ReportBody
      workload={parsed.data}
      afterHeadline={<ShareReportBox workload={parsed.data} />}
    />
  );
}
