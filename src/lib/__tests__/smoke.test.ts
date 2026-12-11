import { describe, expect, it } from "vitest";
import { z } from "zod";

/**
 * Day 1 smoke test. Proves the toolchain is wired up end to end:
 * Vitest runs, TypeScript compiles, and Zod is installed and importable.
 * Real cost-engine tests land on Day 2.
 */
describe("toolchain", () => {
  it("validates a well-formed workload line with Zod", () => {
    const workloadLine = z.object({
      provider: z.string().min(1),
      requestsPerMonth: z.number().int().nonnegative(),
    });

    const parsed = workloadLine.parse({
      provider: "openai",
      requestsPerMonth: 40_000,
    });

    expect(parsed.requestsPerMonth).toBe(40_000);
  });

  it("rejects a negative request count", () => {
    const workloadLine = z.object({
      requestsPerMonth: z.number().int().nonnegative(),
    });

    const result = workloadLine.safeParse({ requestsPerMonth: -1 });

    expect(result.success).toBe(false);
  });
});
