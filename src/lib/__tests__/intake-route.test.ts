/**
 * The intake route, exercised through its HTTP surface.
 *
 * The model call and the two counters are mocked, because what this file is
 * about is the order the route does things in: nothing reaches the paid model
 * after a failed check, and a call that was made is recorded even when its
 * answer is unusable.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

const model = vi.hoisted(() => ({
  enabled: true,
  extract: vi.fn(),
}));

const store = vi.hoisted(() => ({
  configured: true,
  rate: vi.fn(),
  usage: vi.fn(),
  record: vi.fn(),
  budget: vi.fn(),
}));

vi.mock("@/lib/intake-model", () => ({
  intakeEnabled: () => model.enabled,
  extractWorkload: model.extract,
}));

vi.mock("@/lib/limits", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/limits")>();
  return {
    ...actual,
    limitsConfigured: () => store.configured,
    bumpRate: store.rate,
    readDailyUsage: store.usage,
    recordUsage: store.record,
    budgetFor: store.budget,
  };
});

import { POST } from "@/app/api/intake/route";
import { LimitsError } from "@/lib/limits";

const VALID = JSON.stringify({
  lines: [
    {
      label: "Support bot",
      task: "chat",
      quality: "strong",
      currentModelId: "claude-sonnet-5.5",
      requestsPerMonth: 40000,
      inputTokensPerRequest: 2000,
      outputTokensPerRequest: 350,
      repeatedPrefixPercent: 0,
      batchablePercent: 0,
      inferred: ["inputTokensPerRequest"],
    },
  ],
});

function post(text: string, extra: Record<string, string> = {}): Promise<Response> {
  return postRaw(JSON.stringify({ text }), extra);
}

function postRaw(
  raw: string,
  extra: Record<string, string> = {},
): Promise<Response> {
  return POST(
    new Request("http://localhost/api/intake", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": "203.0.113.9",
        ...extra,
      },
      body: raw,
    }),
  );
}

async function body(response: Response) {
  return (await response.json()) as Record<string, unknown>;
}

beforeEach(() => {
  vi.clearAllMocks();
  delete process.env.VERCEL;
  model.enabled = true;
  store.configured = true;
  store.rate.mockResolvedValue({ allowed: true, used: 1 });
  store.usage.mockResolvedValue({ calls: 0, costUsd: 0 });
  store.record.mockResolvedValue(undefined);
  store.budget.mockReturnValue({ allowed: true, spentUsd: 0 });
  model.extract.mockResolvedValue({
    raw: VALID,
    inputTokens: 100,
    outputTokens: 80,
  });
  process.env.LLM_DAILY_SPEND_CAP_USD = "2";
});

describe("POST /api/intake", () => {
  it("returns validated lines and records what the call cost", async () => {
    const response = await post("We run a support bot on Claude Sonnet.");
    const payload = await body(response);

    expect(response.status).toBe(200);
    expect(payload.ok).toBe(true);
    expect((payload.lines as { label: string }[])[0].label).toBe("Support bot");
    expect(store.record).toHaveBeenCalledTimes(1);

    const [, cost] = store.record.mock.calls[0] as [string, number];
    expect(cost).toBeGreaterThan(0);
  });

  it("records the spend even when the answer fails validation", async () => {
    model.extract.mockResolvedValue({
      raw: JSON.stringify({
        lines: [{ label: "x", task: "chat", quality: "strong", currentModelId: "gpt-5-turbo", requestsPerMonth: 1, inputTokensPerRequest: 1, outputTokensPerRequest: 0, repeatedPrefixPercent: 0, batchablePercent: 0, inferred: [] }],
      }),
      inputTokens: 100,
      outputTokens: 80,
    });

    const response = await post("Anything.");
    const payload = await body(response);

    expect(response.status).toBe(502);
    expect(payload.code).toBe("invalid-output");
    expect(store.record).toHaveBeenCalledTimes(1);
  });

  it("refuses an over-long description before any counter or model call", async () => {
    const response = await post("x".repeat(1501));
    const payload = await body(response);

    expect(response.status).toBe(413);
    expect(payload.code).toBe("too-long");
    expect(store.rate).not.toHaveBeenCalled();
    expect(model.extract).not.toHaveBeenCalled();
  });

  it("refuses an empty description", async () => {
    const response = await post("   ");

    expect(response.status).toBe(400);
    expect(model.extract).not.toHaveBeenCalled();
  });

  it("refuses an oversized body before parsing it", async () => {
    const raw = JSON.stringify({ text: "x".repeat(9000) });
    const response = await postRaw(raw, {
      "content-length": String(Buffer.byteLength(raw)),
    });

    expect(response.status).toBe(413);
    expect((await body(response)).code).toBe("too-large");
    expect(store.rate).not.toHaveBeenCalled();
    expect(model.extract).not.toHaveBeenCalled();
  });

  it("refuses an oversized body with no content-length header", async () => {
    const response = await postRaw(JSON.stringify({ text: "x".repeat(9000) }));

    expect(response.status).toBe(413);
    expect((await body(response)).code).toBe("too-large");
    expect(model.extract).not.toHaveBeenCalled();
  });

  it("treats malformed JSON as an empty request", async () => {
    const response = await postRaw("{not json");
    const payload = await body(response);

    expect(response.status).toBe(400);
    expect(payload.code).toBe("empty");
    expect(model.extract).not.toHaveBeenCalled();
  });

  it("uses the platform IP header on Vercel, not a forged forwarded-for", async () => {
    process.env.VERCEL = "1";

    await post("We run a support bot.", {
      "x-forwarded-for": "198.51.100.9",
      "x-vercel-forwarded-for": "203.0.113.7",
    });

    const [key] = store.rate.mock.calls[0] as [string];
    expect(key).toBe("intake:203.0.113.7");
  });

  it("ignores a client-supplied forwarded-for on Vercel", async () => {
    process.env.VERCEL = "1";

    await post("We run a support bot.", {
      "x-forwarded-for": "198.51.100.9",
    });

    const [key] = store.rate.mock.calls[0] as [string];
    expect(key).toBe("intake:unknown");
  });

  it("stops at the sixth read in an hour without calling the model", async () => {
    store.rate.mockResolvedValue({ allowed: false, used: 6 });

    const response = await post("We run a support bot.");
    const payload = await body(response);

    expect(response.status).toBe(429);
    expect(payload.code).toBe("rate-limited");
    expect(model.extract).not.toHaveBeenCalled();
  });

  it("stops when the day is out of budget", async () => {
    store.budget.mockReturnValue({ allowed: false, spentUsd: 1.99, reason: "cap" });

    const response = await post("We run a support bot.");
    const payload = await body(response);

    expect(response.status).toBe(429);
    expect(payload.code).toBe("cap-reached");
    expect(model.extract).not.toHaveBeenCalled();
  });

  it("reports a switched-off reader without touching the counters", async () => {
    model.enabled = false;

    const response = await post("We run a support bot.");
    const payload = await body(response);

    expect(response.status).toBe(503);
    expect(payload.code).toBe("disabled");
    expect(store.rate).not.toHaveBeenCalled();
  });

  it("fails closed when the counters are not configured", async () => {
    store.configured = false;

    const response = await post("We run a support bot.");
    const payload = await body(response);

    expect(response.status).toBe(503);
    expect(payload.code).toBe("unavailable");
    expect(model.extract).not.toHaveBeenCalled();
  });

  it("fails closed when the rate counter throws", async () => {
    store.rate.mockRejectedValue(new LimitsError("The counter did not answer."));

    const response = await post("We run a support bot.");
    const payload = await body(response);

    expect(response.status).toBe(503);
    expect(payload.code).toBe("unavailable");
    expect(model.extract).not.toHaveBeenCalled();
  });
});
