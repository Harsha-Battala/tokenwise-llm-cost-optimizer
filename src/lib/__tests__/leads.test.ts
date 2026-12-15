import { describe, expect, it } from "vitest";

import { isLeadKind, normalizeEmail } from "@/lib/leads";

describe("lead email", () => {
  it("trims and lower-cases", () => {
    expect(normalizeEmail("  Ada@Example.COM ")).toBe("ada@example.com");
  });

  it("refuses what is not an address", () => {
    expect(normalizeEmail("ada")).toBeNull();
    expect(normalizeEmail("ada@example")).toBeNull();
    expect(normalizeEmail("ada @example.com")).toBeNull();
    expect(normalizeEmail("")).toBeNull();
    expect(normalizeEmail(null)).toBeNull();
    expect(normalizeEmail(12)).toBeNull();
  });

  it("refuses an address past the RFC limit", () => {
    const long = `${"a".repeat(250)}@example.com`;
    expect(normalizeEmail(long)).toBeNull();
  });
});

describe("lead kinds", () => {
  it("knows the two reasons a form asks for an address", () => {
    expect(isLeadKind("report")).toBe(true);
    expect(isLeadKind("price-alert")).toBe(true);
    expect(isLeadKind("newsletter")).toBe(false);
    expect(isLeadKind(undefined)).toBe(false);
  });
});
