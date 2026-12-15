/**
 * Transactional email through Resend.
 *
 * Two sends, both triggered by a form: the report link and the price-alert
 * confirmation. Nothing is sent in bulk and nothing is scheduled. If the key is
 * missing the caller says so instead of pretending the mail went out.
 *
 * The bodies are built by pure functions so a test can check them without a
 * network, and they carry no tracking pixel and no marketing.
 */

const ENDPOINT = "https://api.resend.com/emails";
const TIMEOUT_MS = 8000;

export class MailError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MailError";
  }
}

export function mailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL);
}

export interface MailBody {
  subject: string;
  text: string;
  html: string;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function reportEmail(url: string): MailBody {
  const safe = escapeHtml(url);
  return {
    subject: "Your TokenWise report",
    text: [
      "Here is the link to your workload report:",
      "",
      url,
      "",
      "The page recomputes the numbers from the workload you entered, so it stays correct when a price changes.",
      "",
      "TokenWise by Meterline",
    ].join("\n"),
    html: [
      '<div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;line-height:1.6;color:#0f172a">',
      "<p>Here is the link to your workload report:</p>",
      `<p><a href="${safe}">${safe}</a></p>`,
      "<p>The page recomputes the numbers from the workload you entered, so it stays correct when a price changes.</p>",
      '<p style="color:#64748b;font-size:13px">TokenWise by Meterline</p>',
      "</div>",
    ].join(""),
  };
}

export function priceAlertEmail(): MailBody {
  return {
    subject: "Your TokenWise price alert is saved",
    text: [
      "You are on the list.",
      "",
      "I will write once if a model you could use gets cheaper, and only about the workload you saved.",
      "No newsletter, and one email closes it.",
      "",
      "TokenWise by Meterline",
    ].join("\n"),
    html: [
      '<div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;line-height:1.6;color:#0f172a">',
      "<p>You are on the list.</p>",
      "<p>I will write once if a model you could use gets cheaper, and only about the workload you saved. No newsletter, and one email closes it.</p>",
      '<p style="color:#64748b;font-size:13px">TokenWise by Meterline</p>',
      "</div>",
    ].join(""),
  };
}

/** One send. Throws MailError with the provider's status on a refusal. */
export async function sendMail(to: string, body: MailBody): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!key || !from) throw new MailError("Email is not configured.");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `TokenWise <${from}>`,
        to: [to],
        subject: body.subject,
        text: body.text,
        html: body.html,
      }),
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      throw new MailError(
        `Resend returned ${response.status}${detail ? `: ${detail.slice(0, 200)}` : ""}`,
      );
    }
  } catch (error) {
    if (error instanceof MailError) throw error;
    throw new MailError("The email service did not answer.");
  } finally {
    clearTimeout(timer);
  }
}
