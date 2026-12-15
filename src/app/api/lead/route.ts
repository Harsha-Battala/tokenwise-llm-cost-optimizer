/**
 * POST /api/lead
 *
 * Takes an email and what it asked for. The row is written before the send, so
 * an address is not lost when the mail service refuses, and the route says
 * which of the two happened. Sending is capped twice: five an hour per address
 * that asks, and two hundred a day across the tool, which is under Resend's own
 * free-plan limit.
 */

import { NextResponse } from "next/server";

import { clientIp, readBody } from "@/lib/http";
import { isLeadKind, LeadError, normalizeEmail, saveLead } from "@/lib/leads";
import { bumpRate, dayKey, LimitsError, windowStart } from "@/lib/limits";
import { mailConfigured, MailError, priceAlertEmail, reportEmail, sendMail } from "@/lib/mail";
import { looksLikeReportId } from "@/lib/reports";
import { siteUrl } from "@/lib/site";

export const maxDuration = 20;

const MAX_BODY_BYTES = 4_000;
const ASKS_PER_HOUR = 5;
const SENDS_PER_DAY = 200;

function fail(status: number, message: string) {
  return NextResponse.json({ ok: false, message }, { status });
}

export async function POST(request: Request) {
  const body = await readBody(request, MAX_BODY_BYTES);
  if (body === null) return fail(413, "That request is too large.");

  let input: { email?: unknown; kind?: unknown; reportId?: unknown };
  try {
    input = JSON.parse(body) as typeof input;
  } catch {
    return fail(400, "That request could not be read.");
  }

  const email = normalizeEmail(input.email);
  if (!email) return fail(400, "That does not look like an email address.");

  const kind = input.kind;
  if (!isLeadKind(kind)) return fail(400, "That request is missing what it is for.");

  if (kind === "report" && !looksLikeReportId(input.reportId)) {
    return fail(400, "Save the report first, then ask for the link.");
  }

  if (!mailConfigured()) {
    return fail(503, "Email is not switched on yet. Nothing was sent.");
  }

  const ip = clientIp(request);
  try {
    const hour = await bumpRate(`lead:${ip}`, windowStart(), ASKS_PER_HOUR);
    if (!hour.allowed) {
      return fail(429, "That is five asks in an hour. Try again later.");
    }
    const day = await bumpRate(`lead-day:${dayKey()}`, windowStart(), SENDS_PER_DAY);
    if (!day.allowed) {
      return fail(429, "Email is paused for today. Everything else still works.");
    }
  } catch (error) {
    console.warn(
      `lead limit check failed: ${error instanceof LimitsError ? error.message : "unknown"}`,
    );
    return fail(503, "Email is not answering right now. Try again in a minute.");
  }

  const reportId = kind === "report" ? (input.reportId as string) : null;

  try {
    await saveLead({ email, kind, reportId });
  } catch (error) {
    if (error instanceof LeadError && error.message.includes("no longer")) {
      return fail(400, error.message);
    }
    console.warn(
      `lead save failed: ${error instanceof LeadError ? error.message : "unknown"}`,
    );
    return fail(503, "The address could not be saved right now. Try again in a minute.");
  }

  const mail =
    kind === "report" && reportId
      ? reportEmail(`${siteUrl()}/r/${reportId}`)
      : priceAlertEmail();

  try {
    await sendMail(email, mail);
  } catch (error) {
    console.warn(
      `lead send failed: ${error instanceof MailError ? error.message : "unknown"}`,
    );
    return NextResponse.json(
      {
        ok: false,
        saved: true,
        message: "Your address is saved, but the email did not go out. Try again in a minute.",
      },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
