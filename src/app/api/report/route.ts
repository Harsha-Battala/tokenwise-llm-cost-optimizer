/**
 * POST /api/report
 *
 * Saves a workload and returns the id that makes the share link. The body is
 * the same shape the form already validates, so the server and the browser
 * agree on what a workload is. Saving is rate limited because it writes a row,
 * but it costs nothing to price and there is no model call here.
 */

import { NextResponse } from "next/server";

import { clientIp, readBody } from "@/lib/http";
import { bumpRate, dayKey, LimitsError, windowStart } from "@/lib/limits";
import {
  reportsConfigured,
  saveReport,
  ReportError,
} from "@/lib/reports";
import { workloadSchema } from "@/lib/schema";

export const maxDuration = 15;

const MAX_BODY_BYTES = 16_000;
const SAVES_PER_HOUR = 10;
const SAVES_PER_DAY = 500;

function fail(status: number, message: string) {
  return NextResponse.json({ ok: false, message }, { status });
}

export async function POST(request: Request) {
  const body = await readBody(request, MAX_BODY_BYTES);
  if (body === null) return fail(413, "That report is too large to save.");

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(body);
  } catch {
    return fail(400, "That report could not be read.");
  }

  const parsed = workloadSchema.safeParse(parsedJson);
  if (!parsed.success) {
    return fail(400, "Those numbers do not make a workload. Check the form and try again.");
  }

  if (!reportsConfigured()) {
    return fail(503, "Saving is not switched on yet. Your report is still on this page.");
  }

  const ip = clientIp(request);
  try {
    const hour = await bumpRate(`report:${ip}`, windowStart(), SAVES_PER_HOUR);
    if (!hour.allowed) {
      return fail(429, "That is a lot of saved reports in one hour. Try again later.");
    }
    const day = await bumpRate(`report-day:${dayKey()}`, windowStart(), SAVES_PER_DAY);
    if (!day.allowed) {
      return fail(429, "Saving is paused for today. The price is still on this page.");
    }
  } catch (error) {
    console.warn(
      `report limit check failed: ${error instanceof LimitsError ? error.message : "unknown"}`,
    );
    return fail(503, "Saving is not answering right now. Try again in a minute.");
  }

  try {
    const id = await saveReport(parsed.data);
    return NextResponse.json({ ok: true, id });
  } catch (error) {
    console.warn(
      `report save failed: ${error instanceof ReportError ? error.message : "unknown"}`,
    );
    return fail(503, "That report could not be saved. Try again in a minute.");
  }
}
