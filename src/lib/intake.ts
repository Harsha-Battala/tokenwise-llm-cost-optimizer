/**
 * Plain-English intake contract.
 *
 * The model's only job is to turn a paragraph into numbers. It never prices
 * anything and never recommends a model: the engine does that from these
 * fields, deterministically. Everything a model returns is checked here before
 * the form sees it, so a wrong shape becomes a fallback message rather than a
 * half-filled report.
 */

import { z } from "zod";

import { ALL_MODELS, PRICING, getModel } from "./pricing";
import {
  MAX_LINES,
  QUALITY_VALUES,
  TASK_VALUES,
  makeLineId,
  type WorkloadLineDraft,
} from "./schema";

/** The brief asks for about 1,500 characters. Longer text is refused, not truncated. */
export const MAX_INTAKE_CHARS = 1500;

/**
 * The HTTP body, in bytes, before it is parsed. 1,500 characters can be 6,000
 * bytes of UTF-8, and the JSON around it is small, so 8 KB is the ceiling that
 * still lets any valid description through.
 */
export const MAX_INTAKE_BODY_BYTES = 8_000;

/** Small output cap: two questions and eight lines fit in 600 tokens. */
export const MAX_OUTPUT_TOKENS = 600;

/** Five extractions an hour is plenty for one person trying the tool. */
export const PER_IP_LIMIT = 5;
export const PER_IP_WINDOW_MS = 60 * 60 * 1000;

/** A second ceiling for the day, so one noisy IP cannot spend the budget alone. */
export const DAILY_CALL_LIMIT = 1000;

/** App cap from the brief. The console budget is a second, looser stop. */
export const DEFAULT_DAILY_CAP_USD = 2;

/** Cheapest model that can follow a JSON schema. Priced from the same table as the report. */
export const INTAKE_MODEL_ID = "gemini-3.5-flash-lite";

/** Fields the form can mark as guessed rather than read. */
export const INFERRED_FIELDS = [
  "label",
  "task",
  "quality",
  "currentModelId",
  "requestsPerMonth",
  "inputTokensPerRequest",
  "outputTokensPerRequest",
  "repeatedPrefixPercent",
  "batchablePercent",
] as const;

export type InferredField = (typeof INFERRED_FIELDS)[number];

const MODEL_IDS = ALL_MODELS.map((model) => model.id);

/**
 * One extracted line. Strict on purpose: an extra key means the model invented
 * a field, and a number out of range means it misread the text. Both should
 * fail loudly in the route and send the person to the manual form.
 */
export const intakeLineSchema = z.strictObject({
  label: z.string().trim().min(1).max(60),
  task: z.enum(TASK_VALUES),
  quality: z.enum(QUALITY_VALUES),
  currentModelId: z
    .string()
    .refine((id) => MODEL_IDS.includes(id), "Not a model in the price table"),
  requestsPerMonth: z.number().int().min(1).max(50_000_000),
  inputTokensPerRequest: z.number().int().min(1).max(2_000_000),
  outputTokensPerRequest: z.number().int().min(0).max(500_000),
  repeatedPrefixPercent: z.number().min(0).max(100),
  batchablePercent: z.number().min(0).max(100),
  inferred: z.array(z.enum(INFERRED_FIELDS)).max(INFERRED_FIELDS.length),
});

export const intakeSchema = z.strictObject({
  lines: z.array(intakeLineSchema).min(1).max(MAX_LINES),
});

export type IntakeLine = z.infer<typeof intakeLineSchema>;
export type Intake = z.infer<typeof intakeSchema>;

/** What the route hands back. Errors carry a code the copy is chosen from. */
export type IntakeFailureCode =
  | "too-large"
  | "too-long"
  | "empty"
  | "rate-limited"
  | "cap-reached"
  | "timeout"
  | "invalid-output"
  | "model-error"
  | "unavailable"
  | "disabled";

export class IntakeError extends Error {
  readonly code: IntakeFailureCode;

  constructor(code: IntakeFailureCode, message: string) {
    super(message);
    this.name = "IntakeError";
    this.code = code;
  }
}

/**
 * One place for the words a person sees when the reader cannot help. Every
 * message ends with something they can still do, because the manual form is
 * always underneath and always works.
 */
export function failureFor(code: IntakeFailureCode): { status: number; message: string } {
  switch (code) {
    case "empty":
      return { status: 400, message: "Paste a description first, or fill the form in below." };
    case "too-large":
      return {
        status: 413,
        message: "That request is too large. Paste a shorter description, or fill the form in below.",
      };
    case "too-long":
      return {
        status: 413,
        message: `That is over ${MAX_INTAKE_CHARS} characters. Trim it, or put the numbers in below.`,
      };
    case "rate-limited":
      return {
        status: 429,
        message: "That is five reads this hour. The form below does the same job.",
      };
    case "cap-reached":
      return {
        status: 429,
        message: "The AI reader is paused until midnight UTC because today's allowance is used up. The form below still works.",
      };
    case "timeout":
      return {
        status: 504,
        message: "The reader took too long to answer. Try once more, or use the form below.",
      };
    case "invalid-output":
      return {
        status: 502,
        message: "The reader's answer did not pass validation, so nothing was filled in. Use the form below.",
      };
    case "model-error":
      return {
        status: 502,
        message: "The reader is not answering right now. The form below is unaffected.",
      };
    case "disabled":
      return {
        status: 503,
        message: "The AI reader is switched off in this deployment. Everything works without it.",
      };
    case "unavailable":
      return {
        status: 503,
        message: "The reader cannot start safely right now, so it did not run. The form below still works.",
      };
  }
}

/**
 * The catalogue is in the prompt because the model has to pick an id the price
 * table knows. A name it half-remembers is not good enough.
 */
function modelCatalogue(): string {
  return ALL_MODELS.map((model) => {
    const provider = PRICING.find((entry) => entry.id === model.provider);
    return `- ${model.id}: ${model.displayName} (${provider?.name ?? model.provider}, ${model.lineup})`;
  }).join("\n");
}

export const INTAKE_INSTRUCTIONS = `You read a description of how a team uses LLM APIs and turn it into workload lines for a cost calculator.

You do not estimate costs, savings, or recommendations. You only extract numbers.

Rules:
- One line per distinct job in the description, at most ${MAX_LINES}. A support bot and a nightly tagging job are two lines.
- Every number is a plain integer. Convert shorthand: 40k is 40000, 1.2m is 1200000.
- requestsPerMonth is per month, and a bare count with no time period is already monthly. "200k tickets" and "200k tickets a month" both mean 200000. Multiply by 30 only when the text gives a daily rate ("per day", "a day", "daily"), by 7 for a weekly rate, and never multiply a figure that already says per month. If the text gives both a rate and a total, use the total.
- inputTokensPerRequest counts everything sent on one call: system prompt, retrieved context, conversation history, and the user message.
- outputTokensPerRequest is the reply only.
- If the text calls a prompt long without giving a number, use 2000 input tokens. If it gives no token counts at all, use 900 input and 350 output.
- repeatedPrefixPercent is the share of input that is identical on every call, such as a fixed system prompt or instructions. Use 0 when the text says nothing.
- batchablePercent is the share that can wait up to 24 hours, such as nightly jobs or backfills. Use 0 for anything interactive.
- task is one of chat, classification, summarization, code, rag, agentic. Pick what the job is, not what the model is called.
- quality is frontier when a wrong answer is expensive and the work needs the best model, cheapest when the job is simple or very high volume, and strong otherwise. Use strong when the text gives no signal.
- currentModelId must be exactly one of the ids below, choosing the closest model to the one they say they use. Never invent an id. If they name no model, use gpt-6.2-sol.
- inferred lists the field names you guessed or defaulted rather than read, drawn from: label, task, quality, currentModelId, requestsPerMonth, inputTokensPerRequest, outputTokensPerRequest, repeatedPrefixPercent, batchablePercent. A field is only not inferred when the text states it, or it follows by arithmetic from something it states. Any number you took from a default above is inferred: 2000 input tokens after a prompt was called long, and 900 input with 350 output when no counts were given, are both guesses.

Models you may return:
${modelCatalogue()}

Return JSON only, matching the provided schema.`;

/** Gemini's structured-output schema, kept in the loose subset the API accepts. */
export const INTAKE_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    lines: {
      type: "array",
      items: {
        type: "object",
        properties: {
          label: { type: "string" },
          task: { type: "string", enum: [...TASK_VALUES] },
          quality: { type: "string", enum: [...QUALITY_VALUES] },
          currentModelId: { type: "string", enum: MODEL_IDS },
          requestsPerMonth: { type: "integer" },
          inputTokensPerRequest: { type: "integer" },
          outputTokensPerRequest: { type: "integer" },
          repeatedPrefixPercent: { type: "number" },
          batchablePercent: { type: "number" },
          inferred: { type: "array", items: { type: "string" } },
        },
        required: [
          "label",
          "task",
          "quality",
          "currentModelId",
          "requestsPerMonth",
          "inputTokensPerRequest",
          "outputTokensPerRequest",
          "repeatedPrefixPercent",
          "batchablePercent",
          "inferred",
        ],
      },
    },
  },
  required: ["lines"],
} as const;

/**
 * JSON mode still returns a string, and a model can wrap it in a fence. Parse
 * first, validate second, and treat both failures as the same fallback: the
 * person loses nothing but the paragraph they pasted.
 */
export function parseIntake(raw: string): Intake {
  let parsed: unknown;
  try {
    parsed = JSON.parse(stripFence(raw));
  } catch {
    throw new IntakeError("invalid-output", "The model did not return JSON.");
  }

  const result = intakeSchema.safeParse(parsed);
  if (!result.success) {
    const first = result.error.issues[0];
    throw new IntakeError(
      "invalid-output",
      `The model's answer failed validation${first ? ` at ${first.path.join(".")}` : ""}.`,
    );
  }

  return result.data;
}

function stripFence(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed.startsWith("```")) return trimmed;
  return trimmed.replace(/^```(?:json)?\s*/i, "").replace(/```$/, "").trim();
}

/** Cost of one call, priced from the same table the report uses. */
export function callCostUsd(inputTokens: number, outputTokens: number): number {
  const model = getModel(INTAKE_MODEL_ID);
  return (inputTokens * model.inputPerMTok + outputTokens * model.outputPerMTok) / 1_000_000;
}

/**
 * The most one call can cost: the input cap in tokens plus the output cap.
 * Four characters per token is the usual rule of thumb, and rounding up keeps
 * the estimate conservative.
 */
export function worstCaseCallCostUsd(): number {
  return callCostUsd(Math.ceil(MAX_INTAKE_CHARS / 4), MAX_OUTPUT_TOKENS);
}

/**
 * Worst-case spend if every allowed call of the day ran at the cap. This is the
 * number that has to stay under $5, not a guess at typical traffic.
 */
export function worstCaseDailySpendUsd(): number {
  return worstCaseCallCostUsd() * DAILY_CALL_LIMIT;
}

export function dailyCapFromEnv(value: string | undefined): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return DEFAULT_DAILY_CAP_USD;
  return Math.min(parsed, 5);
}

/**
 * Turns one validated line into a draft line. Ids are made in the browser, so a
 * server instance restart can never hand out the same id twice.
 */
export function toDraftLine(line: IntakeLine): WorkloadLineDraft {
  return {
    id: makeLineId(),
    label: line.label,
    task: line.task,
    quality: line.quality,
    currentModelId: line.currentModelId,
    requestsPerMonth: String(line.requestsPerMonth),
    inputTokensPerRequest: String(line.inputTokensPerRequest),
    outputTokensPerRequest: String(line.outputTokensPerRequest),
    repeatedPrefixPercent: String(Math.round(line.repeatedPrefixPercent)),
    batchablePercent: String(Math.round(line.batchablePercent)),
    inferred: [...line.inferred],
  };
}

export function toDraftLines(intake: Intake): WorkloadLineDraft[] {
  return intake.lines.map(toDraftLine);
}

/** The sentence the form shows after a successful read. */
export function extractionSummary(lines: readonly WorkloadLineDraft[]): string {
  const guessed = lines.reduce((total, line) => total + (line.inferred?.length ?? 0), 0);
  const parts = [
    `Read ${lines.length === 1 ? "one line" : `${lines.length} lines`} from your description.`,
  ];
  if (guessed > 0) {
    parts.push(
      `${guessed} ${guessed === 1 ? "value was" : "values were"} guessed, and ${guessed === 1 ? "is" : "are"} marked below. Change anything that is wrong.`,
    );
  } else {
    parts.push("Every value came from the text. Check them anyway.");
  }
  return parts.join(" ");
}
