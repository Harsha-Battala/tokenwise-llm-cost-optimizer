/**
 * Lead capture.
 *
 * An email and what it asked for: a report link or a price alert. The report id
 * is a reference, so the same address can ask about more than one report and
 * the report row itself never holds an address.
 */

import { supabase, SupabaseError } from "./supabase";

export class LeadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LeadError";
  }
}

export const LEAD_KINDS = ["report", "price-alert"] as const;
export type LeadKind = (typeof LEAD_KINDS)[number];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const EMAIL_MAX = 254;

/** Lower-cased and trimmed, or null. The form's own check is looser on purpose. */
export function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const value = raw.trim().toLowerCase();
  if (value.length > EMAIL_MAX) return null;
  return EMAIL_PATTERN.test(value) ? value : null;
}

export function isLeadKind(value: unknown): value is LeadKind {
  return typeof value === "string" && (LEAD_KINDS as readonly string[]).includes(value);
}

export async function saveLead(input: {
  email: string;
  kind: LeadKind;
  reportId: string | null;
}): Promise<void> {
  let response: Response;
  try {
    response = await supabase("/rest/v1/leads", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        email: input.email,
        kind: input.kind,
        report_id: input.reportId,
      }),
    });
  } catch (error) {
    throw new LeadError(
      error instanceof SupabaseError ? error.message : "The lead store did not answer.",
    );
  }

  // A report id that no longer exists fails the foreign key. That is a bad
  // request, not a broken server, and the route says so.
  if (response.status === 409) {
    throw new LeadError("That report link no longer exists.");
  }

  if (!response.ok) {
    throw new LeadError(`The lead store returned ${response.status}.`);
  }
}
