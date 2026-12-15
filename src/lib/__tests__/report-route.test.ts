import { beforeEach, describe, expect, it, vi } from "vitest";

const store = vi.hoisted(() => ({
  configured: true,
  save: vi.fn(),
  rate: vi.fn(),
}));

vi.mock("@/lib/reports", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/reports")>();
  return {
    ...actual,
    reportsConfigured: () => store.configured,
    saveReport: store.save,
  };
});

vi.mock("@/lib/limits", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/limits")>();
  return { ...actual, bumpRate: store.rate };
});

import { POST } from "@/app/api/report/route";
import { ReportError } from "@/lib/reports";

const WORKLOAD = {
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

function post(body: unknown, extra: Record<string, string> = {}) {
  return POST(
    new Request("http://localhost/api/report", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": "203.0.113.9",
        ...extra,
      },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

async function payload(response: Response) {
  return (await response.json()) as Record<string, unknown>;
}

beforeEach(() => {
  vi.clearAllMocks();
  store.configured = true;
  store.rate.mockResolvedValue({ allowed: true, used: 1 });
  store.save.mockResolvedValue("AAAAAAAAAAAAAAAAAAAAAA");
});

describe("POST /api/report", () => {
  it("saves a valid workload and returns the id", async () => {
    const response = await post(WORKLOAD);
    const body = await payload(response);

    expect(response.status).toBe(200);
    expect(body.ok).toBe(true);
    expect(body.id).toBe("AAAAAAAAAAAAAAAAAAAAAA");
    expect(store.save).toHaveBeenCalledTimes(1);
  });

  it("refuses a workload with no lines", async () => {
    const response = await post({ version: 1, lines: [] });

    expect(response.status).toBe(400);
    expect(store.rate).not.toHaveBeenCalled();
    expect(store.save).not.toHaveBeenCalled();
  });

  it("refuses a body past the byte ceiling before parsing it", async () => {
    const response = await post("x".repeat(20_000));

    expect(response.status).toBe(413);
    expect(store.save).not.toHaveBeenCalled();
  });

  it("refuses malformed JSON", async () => {
    const response = await post("{not json");

    expect(response.status).toBe(400);
    expect(store.save).not.toHaveBeenCalled();
  });

  it("stops at the hourly limit", async () => {
    store.rate.mockResolvedValue({ allowed: false, used: 10 });

    const response = await post(WORKLOAD);

    expect(response.status).toBe(429);
    expect(store.save).not.toHaveBeenCalled();
  });

  it("stops when the daily counter is full", async () => {
    store.rate
      .mockResolvedValueOnce({ allowed: true, used: 1 })
      .mockResolvedValueOnce({ allowed: false, used: 500 });

    const response = await post(WORKLOAD);

    expect(response.status).toBe(429);
    expect(store.save).not.toHaveBeenCalled();
  });

  it("says saving is off when the database is not configured", async () => {
    store.configured = false;

    const response = await post(WORKLOAD);

    expect(response.status).toBe(503);
    expect(store.rate).not.toHaveBeenCalled();
  });

  it("turns a store failure into a plain message", async () => {
    store.save.mockRejectedValue(new ReportError("the store did not answer"));

    const response = await post(WORKLOAD);
    const body = await payload(response);

    expect(response.status).toBe(503);
    expect(body.message).toMatch(/could not be saved/i);
  });
});
