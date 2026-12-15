import { describe, expect, it } from "vitest";

import {
  looksLikeReportId,
  newReportId,
  parseReportPayload,
} from "@/lib/reports";

const validWorkload = {
  version: 1,
  lines: [
    {
      id: "line-1",
      label: "Support bot",
      task: "chat",
      quality: "strong",
      currentModelId: "claude-sonnet-5.5",
      requestsPerMonth: 40000,
      inputTokensPerRequest: 2000,
      outputTokensPerRequest: 350,
      repeatedPrefixPercent: 0,
      batchablePercent: 0,
    },
  ],
};

describe("report ids", () => {
  it("is 22 URL-safe characters", () => {
    const id = newReportId();
    expect(id).toHaveLength(22);
    expect(id).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("does not repeat over 500 draws", () => {
    const ids = new Set(Array.from({ length: 500 }, () => newReportId()));
    expect(ids.size).toBe(500);
  });

  it("is deterministic when the bytes are given", () => {
    expect(newReportId((bytes) => bytes.fill(0))).toBe("AAAAAAAAAAAAAAAAAAAAAA");
    // 16 bytes is 128 bits, so the last character carries only two bits.
    expect(newReportId((bytes) => bytes.fill(255))).toBe("_____________________w");
  });

  it("accepts only the shape it writes", () => {
    expect(looksLikeReportId(newReportId())).toBe(true);
    expect(looksLikeReportId("a".repeat(21))).toBe(false);
    expect(looksLikeReportId("a".repeat(23))).toBe(false);
    expect(looksLikeReportId("a".repeat(21) + "!")).toBe(false);
    expect(looksLikeReportId(undefined)).toBe(false);
    expect(looksLikeReportId(42)).toBe(false);
  });
});

describe("stored payloads", () => {
  it("accepts a workload the form would have accepted", () => {
    const parsed = parseReportPayload(validWorkload);
    expect(parsed?.lines[0]?.label).toBe("Support bot");
  });

  it("rejects a payload with no lines", () => {
    expect(parseReportPayload({ version: 1, lines: [] })).toBeNull();
  });

  it("rejects a version it does not know", () => {
    expect(parseReportPayload({ ...validWorkload, version: 2 })).toBeNull();
  });

  it("rejects a model id that is not in the table", () => {
    const broken = {
      ...validWorkload,
      lines: [{ ...validWorkload.lines[0], currentModelId: "made-up-model" }],
    };
    expect(parseReportPayload(broken)).toBeNull();
  });
});
