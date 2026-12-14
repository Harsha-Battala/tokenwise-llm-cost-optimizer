/**
 * Draft persistence.
 *
 * The form writes every keystroke here so a reload does not lose work. This is
 * a draft, not a report: nothing is validated until the person submits, so a
 * half-filled field survives a refresh without being treated as an error.
 */

import {
  MAX_LINES,
  type WorkloadDraft,
  type WorkloadLineDraft,
} from "./schema";

export const STORAGE_KEY = "tokenwise.workload.v1";

const REQUIRED_STRING_FIELDS: (keyof WorkloadLineDraft)[] = [
  "id",
  "label",
  "requestsPerMonth",
  "inputTokensPerRequest",
  "outputTokensPerRequest",
  "repeatedPrefixPercent",
  "batchablePercent",
];

function isLine(value: unknown): value is WorkloadLineDraft {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;

  if (typeof record.task !== "string") return false;
  if (typeof record.quality !== "string") return false;
  if (typeof record.currentModelId !== "string") return false;

  const stringsOk = REQUIRED_STRING_FIELDS.every(
    (field) => typeof record[field] === "string",
  );
  if (!stringsOk) return false;
  if (record.inferred === undefined) return true;

  return (
    Array.isArray(record.inferred) &&
    record.inferred.every((field) => typeof field === "string")
  );
}

/** Pure reader, so the parsing rules can be tested without a browser. */
export function readDraft(raw: string | null): WorkloadDraft | null {
  if (!raw) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }

  if (typeof parsed !== "object" || parsed === null) return null;
  const record = parsed as Record<string, unknown>;

  if (record.version !== 1) return null;
  if (!Array.isArray(record.lines)) return null;

  const lines = record.lines.filter(isLine).slice(0, MAX_LINES);
  if (lines.length === 0) return null;

  return { version: 1, lines };
}

export function loadDraft(): WorkloadDraft | null {
  if (typeof window === "undefined") return null;
  try {
    return readDraft(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveDraft(draft: WorkloadDraft): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // A full or blocked storage should never break typing.
  }
}

export function clearDraft(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to do.
  }
}
