import { describe, expect, it } from "vitest";

import { count, money, share } from "@/lib/format";

describe("report formatting", () => {
  it("drops cents once an amount is ten dollars or more", () => {
    expect(money(9.5)).toBe("$9.50");
    expect(money(10)).toBe("$10");
    expect(money(1234.56)).toBe("$1,235");
  });

  it("treats a missing or broken number as zero", () => {
    expect(money(Number.NaN)).toBe("$0");
    expect(money(Number.POSITIVE_INFINITY)).toBe("$0");
  });

  it("turns a lever into a whole share without dividing by zero", () => {
    expect(share(25, 100)).toBe(25);
    expect(share(25, 0)).toBe(0);
  });

  it("groups request counts", () => {
    expect(count(40000)).toBe("40,000");
  });
});
