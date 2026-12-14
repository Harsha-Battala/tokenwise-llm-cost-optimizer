/**
 * Workload input schema.
 *
 * This is the boundary between what a person types and what the engine prices.
 * Every number arrives from an input field as a string, so the schema coerces
 * and clamps before anything reaches the engine. Nothing here touches the
 * network or the model.
 */

import { z } from "zod";

import type { WorkloadLine } from "./engine";
import {
  PRICING,
  TASK_TYPES,
  findModel,
  type ProviderId,
  type QualityRequirement,
  type TaskType,
} from "./pricing";

/** Past eight lines the form stops being a form and becomes a spreadsheet. */
export const MAX_LINES = 8;

export const TASK_VALUES = [
  "chat",
  "classification",
  "summarization",
  "code",
  "rag",
  "agentic",
] as const satisfies readonly TaskType[];

export const QUALITY_VALUES = [
  "frontier",
  "strong",
  "cheapest",
] as const satisfies readonly QualityRequirement[];

export const QUALITY_LABELS: Record<QualityRequirement, string> = {
  frontier: "Must stay frontier",
  strong: "Good enough is fine",
  cheapest: "Cheapest that works",
};

const percentField = (label: string) =>
  z.coerce
    .number()
    .min(0, `${label} cannot be below 0%`)
    .max(100, `${label} cannot be above 100%`);

export const workloadLineSchema = z.object({
  id: z.string().min(1),
  label: z
    .string()
    .trim()
    .min(1, "Give this line a name")
    .max(60, "Keep the name under 60 characters"),
  task: z.enum(TASK_VALUES),
  quality: z.enum(QUALITY_VALUES),
  currentModelId: z
    .string()
    .min(1, "Choose a model")
    .refine((id) => findModel(id) !== undefined, "Choose a model from the list"),
  requestsPerMonth: z.coerce
    .number()
    .int("Use a whole number of requests")
    .min(1, "Requests per month must be at least 1")
    .max(50_000_000, "That is more requests than anyone sends in a month"),
  inputTokensPerRequest: z.coerce
    .number()
    .int("Use a whole number of tokens")
    .min(1, "Input tokens must be at least 1")
    .max(2_000_000, "That is longer than any single request allows"),
  outputTokensPerRequest: z.coerce
    .number()
    .int("Use a whole number of tokens")
    .min(0, "Output tokens cannot be negative")
    .max(500_000, "That is more output than any model will return"),
  repeatedPrefixPercent: percentField("Repeated prefix share"),
  batchablePercent: percentField("Batchable share"),
});

export const workloadSchema = z.object({
  version: z.literal(1),
  lines: z
    .array(workloadLineSchema)
    .min(1, "Add at least one line")
    .max(MAX_LINES, `Keep the workload to ${MAX_LINES} lines or fewer`),
});

export type WorkloadLineInput = z.infer<typeof workloadLineSchema>;
export type Workload = z.infer<typeof workloadSchema>;

/**
 * What the form actually holds. Numbers stay strings while typing, so an empty
 * field is empty rather than zero, and a half-typed value never becomes NaN in
 * local storage.
 */
export interface WorkloadLineDraft {
  id: string;
  label: string;
  task: TaskType;
  quality: QualityRequirement;
  currentModelId: string;
  requestsPerMonth: string;
  inputTokensPerRequest: string;
  outputTokensPerRequest: string;
  repeatedPrefixPercent: string;
  batchablePercent: string;
  /** Field names the intake model guessed rather than read. Cleared as you edit. */
  inferred?: string[];
}

export interface WorkloadDraft {
  version: 1;
  lines: WorkloadLineDraft[];
}

let serverLineCounter = 0;

/**
 * Line ids only have to be unique inside one draft, but the first draft is also
 * built during the server prerender. A random id there would count as an
 * unstable value, so the server gets a plain counter and the browser gets a
 * real uuid.
 */
export function makeLineId(): string {
  if (typeof window === "undefined") {
    serverLineCounter += 1;
    return `line-server-${serverLineCounter}`;
  }

  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `line-${Math.random().toString(36).slice(2, 10)}`;
}

export function modelsFor(provider: ProviderId) {
  const entry = PRICING.find((candidate) => candidate.id === provider);
  return entry ? entry.models : [];
}

/** The model a new line starts on: the provider's flagship. */
export function defaultModelFor(provider: ProviderId): string {
  const models = modelsFor(provider);
  const flagship = models.find((model) => model.lineup === "flagship");
  return (flagship ?? models[0]).id;
}

export function providerForModel(modelId: string): ProviderId {
  return findModel(modelId)?.provider ?? "openai";
}

export function createDraftLine(provider: ProviderId = "openai"): WorkloadLineDraft {
  return {
    id: makeLineId(),
    label: "",
    task: "chat",
    quality: "strong",
    currentModelId: defaultModelFor(provider),
    requestsPerMonth: "20000",
    inputTokensPerRequest: "900",
    outputTokensPerRequest: "350",
    repeatedPrefixPercent: "0",
    batchablePercent: "0",
  };
}

export function createDraft(): WorkloadDraft {
  return { version: 1, lines: [createDraftLine()] };
}

/** Percent fields become 0 to 1 shares, which is what the engine expects. */
export function toWorkloadLine(line: WorkloadLineInput): WorkloadLine {
  return {
    id: line.id,
    label: line.label,
    task: line.task,
    currentModelId: line.currentModelId,
    requestsPerMonth: line.requestsPerMonth,
    inputTokensPerRequest: line.inputTokensPerRequest,
    outputTokensPerRequest: line.outputTokensPerRequest,
    repeatedPrefixShare: line.repeatedPrefixPercent / 100,
    batchableShare: line.batchablePercent / 100,
    quality: line.quality,
  };
}

export function toWorkloadLines(workload: Workload): WorkloadLine[] {
  return workload.lines.map(toWorkloadLine);
}

/** Field key used by the form to attach an error to one input. */
export function fieldKey(lineId: string, field: string): string {
  return `${lineId}.${field}`;
}

/**
 * Turns Zod issues into a map keyed by line id and field name, so the form can
 * put each message next to the input that caused it.
 */
export function collectErrors(
  lines: readonly WorkloadLineDraft[],
  issues: readonly z.core.$ZodIssue[],
): Record<string, string> {
  const errors: Record<string, string> = {};

  for (const issue of issues) {
    const [, index, field] = issue.path;
    if (typeof index !== "number" || typeof field !== "string") continue;
    const line = lines[index];
    if (!line) continue;
    errors[fieldKey(line.id, field)] ??= issue.message;
  }

  return errors;
}

export const TASK_OPTIONS = TASK_TYPES;
