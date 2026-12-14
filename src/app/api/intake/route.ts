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
  MAX_INTAKE_BODY_BYTES,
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

function firstIp(value: string | null): string | null {
  const first = value?.split(",")[0]?.trim();
  return first || null;
}

/**
 * Vercel sets `x-vercel-forwarded-for` and `x-real-ip` itself, so a caller
 * cannot choose them. The raw `x-forwarded-for` is only read off Vercel, where
 * it is a convenience rather than a guarantee: the per-IP limit slows one
 * visitor down, and the daily spend counter is the actual ceiling.
 */
function clientIp(request: Request): string {
  const platform =
    firstIp(request.headers.get("x-vercel-forwarded-for")) ??
    firstIp(request.headers.get("x-real-ip"));
  if (platform) return platform;
  if (process.env.VERCEL === "1") return "unknown";
  return firstIp(request.headers.get("x-forwarded-for")) ?? "unknown";
}

/**
 * Reads the body with a byte ceiling, before parsing. Content-Length is only a
 * hint, so the stream itself is counted; a body past the cap is cancelled
 * rather than buffered.
 */
async function readBody(request: Request): Promise<string | null> {
  const declared = request.headers.get("content-length");
  if (declared !== null && Number(declared) > MAX_INTAKE_BODY_BYTES) return null;

  if (!request.body) {
    const text = await request.text();
    return new TextEncoder().encode(text).byteLength > MAX_INTAKE_BODY_BYTES
      ? null
      : text;
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_INTAKE_BODY_BYTES) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } catch {
    return "";
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(merged);
}

export async function POST(request: Request) {
  const body = await readBody(request);
  if (body === null) return fail("too-large");

  let text: unknown;
  try {
    ({ text } = JSON.parse(body) as { text?: unknown });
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
