/**
 * Rate limits and the daily spend counter.
 *
 * Both are stored in Supabase rather than in memory, because a serverless
 * instance can be replaced between two requests and an in-memory counter would
 * quietly reset. The rule is fail closed: if the store cannot answer, the
 * endpoint refuses to spend, because a reader that cannot count is a reader
 * that can run up a bill.
 */

import { DAILY_CALL_LIMIT } from "./intake";

const TIMEOUT_MS = 4000;

export class LimitsError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LimitsError";
  }
}

function config(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return { url: url.replace(/\/$/, ""), key };
}

export function limitsConfigured(): boolean {
  return config() !== null;
}

/** Midnight UTC, the reset point the copy promises. */
export function dayKey(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/** The hour a request falls in, so five an hour means five in any 60 minutes. */
export function windowStart(now: Date = new Date()): string {
  const floored = new Date(now);
  floored.setUTCMinutes(0, 0, 0);
  return floored.toISOString();
}

async function call(path: string, init: RequestInit = {}): Promise<Response> {
  const settings = config();
  if (!settings) throw new LimitsError("Supabase is not configured.");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    return await fetch(`${settings.url}${path}`, {
      ...init,
      headers: {
        apikey: settings.key,
        Authorization: `Bearer ${settings.key}`,
        "Content-Type": "application/json",
        ...(init.headers ?? {}),
      },
      signal: controller.signal,
      cache: "no-store",
    });
  } catch {
    throw new LimitsError("The counter did not answer.");
  } finally {
    clearTimeout(timer);
  }
}

/** One increment against a key, returning whether this request is inside the limit. */
export async function bumpRate(
  key: string,
  window: string,
  limit: number,
): Promise<{ allowed: boolean; used: number }> {
  const response = await call("/rest/v1/rpc/bump_rate", {
    method: "POST",
    body: JSON.stringify({ p_key: key, p_window: window, p_limit: limit }),
  });

  if (!response.ok) throw new LimitsError(`Rate counter returned ${response.status}.`);

  const rows = (await response.json()) as { allowed: boolean; used: number }[];
  const row = rows[0];
  if (!row) throw new LimitsError("Rate counter returned no row.");
  return { allowed: row.allowed === true, used: Number(row.used) };
}

/** What the day has spent so far. */
export async function readDailyUsage(
  day: string,
): Promise<{ calls: number; costUsd: number }> {
  const response = await call(
    `/rest/v1/llm_usage?day=eq.${day}&select=calls,cost_usd`,
  );

  if (!response.ok) throw new LimitsError(`Usage table returned ${response.status}.`);

  const rows = (await response.json()) as { calls: number; cost_usd: string | number }[];
  const row = rows[0];
  if (!row) return { calls: 0, costUsd: 0 };
  return { calls: Number(row.calls), costUsd: Number(row.cost_usd) };
}

/** Add one call and its cost to the day. */
export async function recordUsage(day: string, costUsd: number): Promise<void> {
  const response = await call("/rest/v1/rpc/bump_llm_usage", {
    method: "POST",
    body: JSON.stringify({ p_day: day, p_cost: costUsd }),
  });

  if (!response.ok) throw new LimitsError(`Usage counter returned ${response.status}.`);
}

export type IntakeBudget =
  | { allowed: true; spentUsd: number }
  | { allowed: false; spentUsd: number; reason: "cap" | "calls" };

/**
 * Pure decision, so the arithmetic can be tested without a database. A call is
 * allowed only if the worst-case cost of this request still fits under the cap.
 */
export function budgetFor(
  usage: { calls: number; costUsd: number },
  worstCaseCallUsd: number,
  capUsd: number,
): IntakeBudget {
  if (usage.calls >= DAILY_CALL_LIMIT) {
    return { allowed: false, spentUsd: usage.costUsd, reason: "calls" };
  }
  if (usage.costUsd + worstCaseCallUsd > capUsd) {
    return { allowed: false, spentUsd: usage.costUsd, reason: "cap" };
  }
  return { allowed: true, spentUsd: usage.costUsd };
}
