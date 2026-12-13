import { describe, expect, it } from "vitest";

import { MAX_LINES, createDraftLine } from "@/lib/schema";
import { STORAGE_KEY, readDraft } from "@/lib/storage";

function raw(lines: unknown[], version = 1): string {
  return JSON.stringify({ version, lines });
}

describe("draft storage", () => {
  it("uses a versioned key so an old draft cannot be read as this one", () => {
    expect(STORAGE_KEY).toBe("tokenwise.workload.v1");
  });

  it("returns nothing when there is no saved draft", () => {
    expect(readDraft(null)).toBeNull();
    expect(readDraft("")).toBeNull();
  });

  it("returns nothing for corrupt json", () => {
    expect(readDraft("{not json")).toBeNull();
  });

  it("returns nothing when the version does not match", () => {
    expect(readDraft(raw([createDraftLine()], 2))).toBeNull();
  });

  it("returns nothing when no line survived the shape check", () => {
    expect(readDraft(raw([{ id: "x" }]))).toBeNull();
  });

  it("keeps a half-filled draft so a reload does not lose typing", () => {
    const line = createDraftLine();
    const draft = readDraft(raw([{ ...line, label: "", requestsPerMonth: "" }]));

    expect(draft?.lines[0].label).toBe("");
    expect(draft?.lines[0].requestsPerMonth).toBe("");
  });

  it("drops lines beyond the limit instead of failing the whole draft", () => {
    const lines = Array.from({ length: MAX_LINES + 3 }, () => createDraftLine());
    const draft = readDraft(raw(lines));

    expect(draft?.lines).toHaveLength(MAX_LINES);
  });
});
