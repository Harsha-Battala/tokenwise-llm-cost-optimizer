import { afterEach, describe, expect, it } from "vitest";

import { mailConfigured, priceAlertEmail, reportEmail } from "@/lib/mail";

const URL = "https://tokenwise-llm.vercel.app/r/AAAAAAAAAAAAAAAAAAAAAA";

describe("the report email", () => {
  it("carries the link and nothing else worth clicking", () => {
    const body = reportEmail(URL);
    expect(body.subject).toBe("Your TokenWise report");
    expect(body.text).toContain(URL);
    expect(body.html).toContain(`href="${URL}"`);
    // The link is the only address in the body, once as a link and once as text.
    expect(body.html.match(/https?:\/\//g)).toHaveLength(2);
  });

  it("escapes the link before putting it in HTML", () => {
    const body = reportEmail('https://example.com/r/x?a=1&b="2"');
    expect(body.html).toContain("&amp;");
    expect(body.html).toContain("&quot;");
  });
});

describe("the price alert email", () => {
  it("promises one note and no schedule", () => {
    const body = priceAlertEmail();
    expect(body.subject).toBe("Your TokenWise price alert is saved");
    expect(body.text).toContain("You are on the list.");
    expect(body.text).not.toContain("http");
  });
});

describe("mail configuration", () => {
  const saved = { ...process.env };

  afterEach(() => {
    process.env = { ...saved };
  });

  it("is off until both the key and the sender are set", () => {
    delete process.env.RESEND_API_KEY;
    delete process.env.RESEND_FROM_EMAIL;
    expect(mailConfigured()).toBe(false);

    process.env.RESEND_API_KEY = "re_test";
    expect(mailConfigured()).toBe(false);

    process.env.RESEND_FROM_EMAIL = "onboarding@resend.dev";
    expect(mailConfigured()).toBe(true);
  });
});
