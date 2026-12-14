import { describe, expect, it } from "vitest";

import {
  DAILY_CALL_LIMIT,
  failureFor,
  worstCaseCallCostUsd,
  type IntakeFailureCode,
} from "@/lib/intake";
import { budgetFor, dayKey, windowStart } from "@/lib/limits";

const allCodes: IntakeFailureCode[] = [
  "too-large",
  "empty",
  "too-long",
  "rate-limited",
  "cap-reached",
  "timeout",
  "invalid-output",
  "model-error",
  "disabled",
  "unavailable",
];

describe("intake budget", () => {
  it("allows a call while the worst case still fits under the cap", () => {
    const decision = budgetFor(
      { calls: 10, costUsd: 0.5 },
      worstCaseCallCostUsd(),
      2,
    );
    expect(decision.allowed).toBe(true);
  });

  it("blocks before the call that would cross the cap", () => {
    const decision = budgetFor(
      { calls: 10, costUsd: 1.999 },
      worstCaseCallCostUsd(),
      2,
    );
    expect(decision.allowed).toBe(false);
    if (!decision.allowed) expect(decision.reason).toBe("cap");
  });

  it("blocks on the daily call count even when the money is left", () => {
    const decision = budgetFor(
      { calls: DAILY_CALL_LIMIT, costUsd: 0 },
      worstCaseCallCostUsd(),
      2,
    );
    expect(decision.allowed).toBe(false);
    if (!decision.allowed) expect(decision.reason).toBe("calls");
  });
});

describe("clock keys", () => {
  it("uses the UTC date, which is the reset the copy promises", () => {
    expect(dayKey(new Date("2026-12-14T23:59:00Z"))).toBe("2026-12-14");
    expect(dayKey(new Date("2026-12-15T00:01:00Z"))).toBe("2026-12-15");
  });

  it("floors the rate window to the hour", () => {
    expect(windowStart(new Date("2026-12-14T10:42:13Z"))).toBe(
      "2026-12-14T10:00:00.000Z",
    );
  });
});

describe("fallback copy", () => {
  it("gives every failure a status and a next step", () => {
    for (const code of allCodes) {
      const { status, message } = failureFor(code);
      expect(status).toBeGreaterThanOrEqual(400);
      expect(message.length).toBeGreaterThan(20);
      expect(message).toMatch(/below|form|midnight|once more|works/i);
    }
  });

  it("treats limits as 429, not as a server fault", () => {
    expect(failureFor("rate-limited").status).toBe(429);
    expect(failureFor("cap-reached").status).toBe(429);
  });
});
