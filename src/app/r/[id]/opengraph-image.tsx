import { ImageResponse } from "next/og";

import { analyseWorkload } from "@/lib/engine";
import { money } from "@/lib/format";
import { readReport } from "@/lib/reports";
import { toWorkloadLines } from "@/lib/schema";

export const alt = "A TokenWise report: what an LLM workload costs and what it should";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let monthlySaving: number | null = null;
  let lines = 0;

  try {
    const workload = await readReport(id);
    if (workload) {
      const report = analyseWorkload(toWorkloadLines(workload));
      monthlySaving = report.totals.totalSavings;
      lines = workload.lines.length;
    }
  } catch {
    // A broken store still gets a card; it just cannot show a number.
  }

  const headline =
    monthlySaving === null
      ? "A workload, priced."
      : monthlySaving < 1
        ? "Already at the floor."
        : `${money(monthlySaving)} a month, found.`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0f172a",
          color: "#f8fafc",
          padding: 64,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 28, letterSpacing: 2, color: "#94a3b8" }}>
          TOKENWISE
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.1 }}>
            {headline}
          </div>
          <div style={{ fontSize: 30, color: "#cbd5e1" }}>
            {lines === 0
              ? "Every number from the price table, no model guessing."
              : `${lines} ${lines === 1 ? "line" : "lines"}, priced from the published table.`}
          </div>
        </div>
        <div style={{ fontSize: 24, color: "#94a3b8" }}>
          tokenwise · make every token count
        </div>
      </div>
    ),
    size,
  );
}
