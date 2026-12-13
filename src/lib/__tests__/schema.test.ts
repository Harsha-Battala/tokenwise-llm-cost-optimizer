import { describe, expect, it } from "vitest";

import { TASK_TYPES } from "@/lib/pricing";
import {
  MAX_LINES,
  TASK_VALUES,
  createDraft,
  createDraftLine,
  toWorkloadLine,
  workloadSchema,
  type WorkloadLineDraft,
} from "@/lib/schema";

function draft(overrides: Partial<WorkloadLineDraft> = {}): WorkloadLineDraft {
  return { ...createDraftLine("openai"), label: "Support chat", ...overrides };
}

function parse(lines: unknown[]) {
  return workloadSchema.safeParse({ version: 1, lines });
}

describe("workload schema", () => {
  it("accepts a filled line and coerces the numeric fields", () => {
    const result = parse([draft({ requestsPerMonth: "40000" })]);

    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.data.lines[0].requestsPerMonth).toBe(40_000);
    expect(result.data.lines[0].currentModelId).toBe("gpt-6.3-astra");
  });

  it("rejects a line without a name", () => {
    const result = parse([draft({ label: "   " })]);

    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.error.issues[0].message).toBe("Give this line a name");
  });

  it("rejects zero requests instead of pricing an empty workload", () => {
    const result = parse([draft({ requestsPerMonth: "0" })]);

    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.error.issues[0].message).toContain("at least 1");
  });

  it("rejects a share above 100 percent", () => {
    const result = parse([draft({ repeatedPrefixPercent: "120" })]);

    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.error.issues[0].message).toContain("100%");
  });

  it("rejects a model that is not in the price table", () => {
    const result = parse([draft({ currentModelId: "gpt-9-imaginary" })]);

    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.error.issues[0].message).toBe("Choose a model from the list");
  });

  it("requires at least one line", () => {
    const result = parse([]);

    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.error.issues[0].message).toBe("Add at least one line");
  });

  it("stops the workload growing past the line limit", () => {
    const lines = Array.from({ length: MAX_LINES + 1 }, (_, index) =>
      draft({ id: `line-${index}`, label: `Line ${index + 1}` }),
    );

    const result = parse(lines);

    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.error.issues[0].message).toContain(`${MAX_LINES} lines`);
  });

  it("turns percent fields into the 0 to 1 shares the engine expects", () => {
    const result = parse([
      draft({ repeatedPrefixPercent: "25", batchablePercent: "40" }),
    ]);

    expect(result.success).toBe(true);
    if (!result.success) return;

    const line = toWorkloadLine(result.data.lines[0]);

    expect(line.repeatedPrefixShare).toBe(0.25);
    expect(line.batchableShare).toBe(0.4);
    expect(line.quality).toBe("strong");
  });

  it("gives a new line that its own schema accepts", () => {
    const line = createDraftLine("google");
    const result = parse([{ ...line, label: "Nightly summaries" }]);

    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.data.lines[0].currentModelId).toBe("gemini-4-carbon");
  });

  it("starts with one line so the form is never empty", () => {
    expect(createDraft().lines).toHaveLength(1);
  });

  it("keeps the task list in sync with the price table", () => {
    expect([...TASK_VALUES]).toEqual([...TASK_TYPES]);
  });
});
