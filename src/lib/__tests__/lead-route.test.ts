import { beforeEach, describe, expect, it, vi } from "vitest";

const mail = vi.hoisted(() => ({ configured: true, send: vi.fn() }));
const store = vi.hoisted(() => ({ save: vi.fn(), rate: vi.fn() }));

vi.mock("@/lib/mail", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/mail")>();
  return {
    ...actual,
    mailConfigured: () => mail.configured,
    sendMail: mail.send,
  };
});

vi.mock("@/lib/leads", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/leads")>();
  return { ...actual, saveLead: store.save };
});

vi.mock("@/lib/limits", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/limits")>();
  return { ...actual, bumpRate: store.rate };
});

import { POST } from "@/app/api/lead/route";
import { LeadError } from "@/lib/leads";
import { MailError } from "@/lib/mail";

const REPORT_ID = "AAAAAAAAAAAAAAAAAAAAAA";

function post(body: unknown) {
  return POST(
    new Request("http://localhost/api/lead", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-for": "203.0.113.9",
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
  mail.configured = true;
  store.rate.mockResolvedValue({ allowed: true, used: 1 });
  store.save.mockResolvedValue(undefined);
  mail.send.mockResolvedValue(undefined);
});

describe("POST /api/lead", () => {
  it("saves a price alert and sends the confirmation", async () => {
    const response = await post({ email: "Ada@Example.com", kind: "price-alert" });

    expect(response.status).toBe(200);
    expect(store.save).toHaveBeenCalledWith({
      email: "ada@example.com",
      kind: "price-alert",
      reportId: null,
    });
    expect(mail.send).toHaveBeenCalledTimes(1);
    const [to, body] = mail.send.mock.calls[0] as [string, { subject: string }];
    expect(to).toBe("ada@example.com");
    expect(body.subject).toContain("price alert");
  });

  it("saves a report request and emails the link", async () => {
    const response = await post({
      email: "ada@example.com",
      kind: "report",
      reportId: REPORT_ID,
    });

    expect(response.status).toBe(200);
    expect(store.save).toHaveBeenCalledWith({
      email: "ada@example.com",
      kind: "report",
      reportId: REPORT_ID,
    });
    const [, body] = mail.send.mock.calls[0] as [string, { text: string }];
    expect(body.text).toContain(`/r/${REPORT_ID}`);
  });

  it("refuses a report request with no saved report", async () => {
    const response = await post({ email: "ada@example.com", kind: "report" });

    expect(response.status).toBe(400);
    expect(store.save).not.toHaveBeenCalled();
    expect(mail.send).not.toHaveBeenCalled();
  });

  it("refuses an address that is not one", async () => {
    const response = await post({ email: "ada", kind: "price-alert" });

    expect(response.status).toBe(400);
    expect(store.save).not.toHaveBeenCalled();
  });

  it("refuses an unknown reason for the address", async () => {
    const response = await post({ email: "ada@example.com", kind: "newsletter" });

    expect(response.status).toBe(400);
    expect(store.save).not.toHaveBeenCalled();
  });

  it("stops at five asks an hour", async () => {
    store.rate.mockResolvedValue({ allowed: false, used: 5 });

    const response = await post({ email: "ada@example.com", kind: "price-alert" });

    expect(response.status).toBe(429);
    expect(store.save).not.toHaveBeenCalled();
    expect(mail.send).not.toHaveBeenCalled();
  });

  it("stops when the daily send cap is full", async () => {
    store.rate
      .mockResolvedValueOnce({ allowed: true, used: 1 })
      .mockResolvedValueOnce({ allowed: false, used: 200 });

    const response = await post({ email: "ada@example.com", kind: "price-alert" });

    expect(response.status).toBe(429);
    expect(mail.send).not.toHaveBeenCalled();
  });

  it("says email is off when it is not configured", async () => {
    mail.configured = false;

    const response = await post({ email: "ada@example.com", kind: "price-alert" });
    const body = await payload(response);

    expect(response.status).toBe(503);
    expect(body.message).toMatch(/not switched on/i);
    expect(store.save).not.toHaveBeenCalled();
  });

  it("reports a link whose report no longer exists", async () => {
    store.save.mockRejectedValue(new LeadError("That report link no longer exists."));

    const response = await post({
      email: "ada@example.com",
      kind: "report",
      reportId: REPORT_ID,
    });

    expect(response.status).toBe(400);
    expect(mail.send).not.toHaveBeenCalled();
  });

  it("keeps the address when the send fails, and says so", async () => {
    mail.send.mockRejectedValue(new MailError("Resend returned 403"));

    const response = await post({ email: "ada@example.com", kind: "price-alert" });
    const body = await payload(response);

    expect(response.status).toBe(502);
    expect(body.saved).toBe(true);
    expect(body.message).toMatch(/did not go out/i);
  });

  it("refuses an oversized body", async () => {
    const response = await post("x".repeat(5000));

    expect(response.status).toBe(413);
    expect(store.save).not.toHaveBeenCalled();
  });
});
