/**
 * POST /api/intake
 *
 * The only route that spends money. Order matters: length, then key, then the
 * counter, then the budget, and only then the call. If any check cannot be
 * answered, the route refuses rather than guessing, and the page keeps its
 * manual form.
 */

import { NextResponse } from "next/server";

import {
  IntakeError,
  MAX_INTAKE_CHARS,
  PER_IP_LIMIT,
  callCostUsd,
  dailyCapFromEnv,
  failureFor,
  parseIntake,
  worstCaseCallCostUsd,
  type IntakeFailureCode,
} from "@/lib/intake";
import { extractWorkload, intakeEnabled } from "@/lib/intake-model";
import {
  LimitsError,
  budgetFor,
  bumpRate,
  dayKey,
  limitsConfigured,
  readDailyUsage,
  recordUsage,
  windowStart,
} from "@/lib/limits";

export const maxDuration = 20;

function fail(code: IntakeFailureCode, detail?: string) {
  const { status, message } = failureFor(code);
  if (detail) console.warn(`intake ${code}: ${detail}`);
  return NextResponse.json({ ok: false, code, message }, { status });
}

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function POST(request: Request) {
  let text: unknown;
  try {
    ({ text } = (await request.json()) as { text?: unknown });
  } catch {
    return fail("empty");
  }

  if (typeof text !== "string" || text.trim().length === 0) {
    return fail("empty");
  }

  if (text.length > MAX_INTAKE_CHARS) {
    return fail("too-long");
  }

  if (!intakeEnabled()) return fail("disabled");
  if (!limitsConfigured()) return fail("unavailable", "Supabase env missing");

  const day = dayKey();
  const ip = clientIp(request);

  try {
    const rate = await bumpRate(`intake:${ip}`, windowStart(), PER_IP_LIMIT);
    if (!rate.allowed) return fail("rate-limited", `ip ${ip} used ${rate.used}`);
  } catch (error) {
    return fail(
      "unavailable",
      error instanceof LimitsError ? error.message : "rate check failed",
    );
  }

  const capUsd = dailyCapFromEnv(process.env.LLM_DAILY_SPEND_CAP_USD);

  try {
    const usage = await readDailyUsage(day);
    const budget = budgetFor(usage, worstCaseCallCostUsd(), capUsd);
    if (!budget.allowed) {
      return fail(
        "cap-reached",
        `${budget.reason} at $${budget.spentUsd.toFixed(2)} of $${capUsd}`,
      );
    }
  } catch (error) {
    return fail(
      "unavailable",
      error instanceof LimitsError ? error.message : "budget check failed",
    );
  }

  let raw: string;
  let inputTokens: number;
  let outputTokens: number;

  try {
    ({ raw, inputTokens, outputTokens } = await extractWorkload(text));
  } catch (error) {
    if (error instanceof IntakeError) return fail(error.code, error.message);
    return fail("model-error", "unexpected error");
  }

  // The tokens are already spent, so record them before deciding what to tell
  // the person. A failed write is logged, not hidden: the read check above is
  // what keeps the cap honest.
  try {
    await recordUsage(day, callCostUsd(inputTokens, outputTokens));
  } catch (error) {
    console.warn(
      `intake usage write failed: ${error instanceof Error ? error.message : "unknown"}`,
    );
  }

  try {
    const intake = parseIntake(raw);
    return NextResponse.json({ ok: true, lines: intake.lines });
  } catch (error) {
    if (error instanceof IntakeError) return fail(error.code, error.message);
    return fail("invalid-output", "unexpected validation error");
  }
}
