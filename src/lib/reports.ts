/**
 * Saved reports.
 *
 * A report is the workload as the person entered it, stored as JSON under a
 * random id. Only the input is stored; the numbers are recomputed with the same
 * engine on every read, so a shared link cannot show a price the current table
 * does not produce, and there is no second implementation to keep in step.
 *
 * The id carries 128 bits of randomness, so the link is shareable without a
 * login and not findable by guessing. Nothing personal is stored in this row.
 */

import { supabase, supabaseConfigured, SupabaseError } from "./supabase";
import { workloadSchema, type Workload } from "./schema";

export class ReportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ReportError";
  }
}

const ID_BYTES = 16;
const ID_PATTERN = /^[A-Za-z0-9_-]{22}$/;

/** 16 random bytes as base64url: 22 characters, unguessable, URL-safe. */
export function newReportId(fill?: (bytes: Uint8Array) => void): string {
  const bytes = new Uint8Array(ID_BYTES);
  if (fill) {
    fill(bytes);
  } else {
    crypto.getRandomValues(bytes);
  }
  return Buffer.from(bytes).toString("base64url");
}

export function looksLikeReportId(value: unknown): value is string {
  return typeof value === "string" && ID_PATTERN.test(value);
}

/** Kept separate from the fetch so a bad payload can be tested without a network. */
export function parseReportPayload(value: unknown): Workload | null {
  const parsed = workloadSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

export function reportsConfigured(): boolean {
  return supabaseConfigured();
}

/** Stores the workload and returns the id the link is built from. */
export async function saveReport(workload: Workload): Promise<string> {
  const id = newReportId();

  let response: Response;
  try {
    response = await supabase("/rest/v1/reports", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ id, payload: workload }),
    });
  } catch (error) {
    throw new ReportError(
      error instanceof SupabaseError ? error.message : "The report store did not answer.",
    );
  }

  if (!response.ok) {
    throw new ReportError(`The report store returned ${response.status}.`);
  }

  return id;
}

/** The stored workload, or null when the id is unknown or the row is unreadable. */
export async function readReport(id: string): Promise<Workload | null> {
  if (!looksLikeReportId(id)) return null;

  let response: Response;
  try {
    response = await supabase(
      `/rest/v1/reports?id=eq.${encodeURIComponent(id)}&select=payload`,
    );
  } catch (error) {
    throw new ReportError(
      error instanceof SupabaseError ? error.message : "The report store did not answer.",
    );
  }

  if (!response.ok) {
    throw new ReportError(`The report store returned ${response.status}.`);
  }

  const rows = (await response.json()) as { payload?: unknown }[];
  return parseReportPayload(rows[0]?.payload);
}
