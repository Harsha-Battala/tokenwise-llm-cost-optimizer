import { describe, expect, it } from "vitest";

import {
  DAILY_CALL_LIMIT,
  IntakeError,
  MAX_INTAKE_BODY_BYTES,
  MAX_INTAKE_CHARS,
  MAX_OUTPUT_TOKENS,
  callCostUsd,
  dailyCapFromEnv,
  extractionSummary,
  parseIntake,
  toDraftLines,
  worstCaseCallCostUsd,
  worstCaseDailySpendUsd,
} from "@/lib/intake";

const valid = JSON.stringify({
  lines: [
    {
      label: "Support chat",
      task: "chat",
      quality: "strong",
      currentModelId: "gpt-6.2-sol",
      requestsPerMonth: 40000,
      inputTokensPerRequest: 2000,
      outputTokensPerRequest: 350,
      repeatedPrefixPercent: 45,
      batchablePercent: 0,
      inferred: ["repeatedPrefixPercent"],
    },
    {
      label: "Nightly ticket tagging",
      task: "classification",
      quality: "cheapest",
      currentModelId: "gemini-3.5-flash-lite",
      requestsPerMonth: 200000,
      inputTokensPerRequest: 600,
      outputTokensPerRequest: 40,
      repeatedPrefixPercent: 0,
      batchablePercent: 100,
      inferred: [],
    },
  ],
});

describe("intake output validation", () => {
  it("accepts valid model output and turns it into draft lines", () => {
    const intake = parseIntake(valid);
    const lines = toDraftLines(intake);

    expect(lines).toHaveLength(2);
    expect(lines[0].requestsPerMonth).toBe("40000");
    expect(lines[0].repeatedPrefixPercent).toBe("45");
    expect(lines[0].inferred).toEqual(["repeatedPrefixPercent"]);
    expect(lines[1].batchablePercent).toBe("100");
    expect(lines[1].task).toBe("classification");
    expect(new Set(lines.map((line) => line.id)).size).toBe(2);
  });

  it("summarises how many values were guessed", () => {
    const lines = toDraftLines(parseIntake(valid));
    expect(extractionSummary(lines)).toContain("Read 2 lines");
    expect(extractionSummary(lines)).toContain("1 value was guessed");
  });

  it.each([
    [
      "an invented model id",
      JSON.parse(valid.replace("gpt-6.2-sol", "gpt-5-turbo")),
      "currentModelId",
    ],
    [
      "a percent above 100",
      (() => {
        const copy = JSON.parse(valid);
        copy.lines[0].batchablePercent = 140;
        return copy;
      })(),
      "batchablePercent",
    ],
    [
      "a fractional request count",
      (() => {
        const copy = JSON.parse(valid);
        copy.lines[0].requestsPerMonth = 40000.5;
        return copy;
      })(),
      "requestsPerMonth",
    ],
    [
      "a token count sent as a string",
      (() => {
        const copy = JSON.parse(valid);
        copy.lines[1].inputTokensPerRequest = "600";
        return copy;
      })(),
      "inputTokensPerRequest",
    ],
    [
      "a field the model invented",
      (() => {
        const copy = JSON.parse(valid);
        copy.lines[0].savings = 900;
        return copy;
      })(),
      "",
    ],
  ])("rejects %s", (_name, payload, path) => {
    expect(() => parseIntake(JSON.stringify(payload))).toThrowError(IntakeError);

    try {
      parseIntake(JSON.stringify(payload));
    } catch (error) {
      const failure = error as IntakeError;
      expect(failure.code).toBe("invalid-output");
      if (path) expect(failure.message).toContain(path);
    }
  });

  it("rejects text that is not JSON at all", () => {
    expect(() => parseIntake("I think about 40k chats a month")).toThrowError(
      /did not return JSON/,
    );
  });

  it("tolerates a JSON code fence", () => {
    expect(parseIntake("```json\n" + valid + "\n```").lines).toHaveLength(2);
  });
});

describe("intake spend limits", () => {
  it("cannot spend more than $5 a day even with every call at the cap", () => {
    expect(worstCaseDailySpendUsd()).toBeLessThan(5);
    expect(worstCaseDailySpendUsd()).toBeCloseTo(
      worstCaseCallCostUsd() * DAILY_CALL_LIMIT,
      10,
    );
  });

  it("the body cap leaves room for the longest valid description", () => {
    // Four bytes per character is the worst case for UTF-8, plus the JSON keys.
    expect(MAX_INTAKE_BODY_BYTES).toBeGreaterThan(MAX_INTAKE_CHARS * 4);
  });

  it("stays under both caps even if every character is a token", () => {
    // The four-characters-per-token rule is a rule of thumb, so the ceiling is
    // checked against the pessimistic case: 1,500 input tokens, not 375.
    const pessimistic =
      callCostUsd(MAX_INTAKE_CHARS, MAX_OUTPUT_TOKENS) * DAILY_CALL_LIMIT;

    expect(pessimistic).toBeLessThan(2);
    expect(pessimistic).toBeLessThan(5);
  });

  it("prices a call from the same table as the report", () => {
    // Flash-Lite is $0.30 in and $2.50 out per million tokens.
    expect(callCostUsd(1_000_000, 0)).toBeCloseTo(0.3, 10);
    expect(callCostUsd(0, 1_000_000)).toBeCloseTo(2.5, 10);
  });

  it("keeps the daily cap under the hard limit whatever the env says", () => {
    expect(dailyCapFromEnv(undefined)).toBe(2);
    expect(dailyCapFromEnv("1.5")).toBe(1.5);
    expect(dailyCapFromEnv("50")).toBe(5);
    expect(dailyCapFromEnv("nonsense")).toBe(2);
  });
});
