/**
 * The one network call in the product.
 *
 * Gemini reads the paragraph and returns JSON against the schema in
 * `intake.ts`. Everything else, including the price of this call, is computed
 * locally. The call is capped, timed, and never retried automatically: a retry
 * is another charge, and the manual form is already on the page.
 */

import {
  INTAKE_INSTRUCTIONS,
  INTAKE_MODEL_ID,
  INTAKE_RESPONSE_SCHEMA,
  MAX_OUTPUT_TOKENS,
  IntakeError,
} from "./intake";

const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";
const TIMEOUT_MS = 12_000;

interface GeminiUsage {
  promptTokenCount?: number;
  candidatesTokenCount?: number;
  thoughtsTokenCount?: number;
}

interface GeminiBody {
  candidates?: {
    content?: { parts?: { text?: string }[] };
    finishReason?: string;
  }[];
  usageMetadata?: GeminiUsage;
}

export function intakeEnabled(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}

/**
 * Calls the model and returns the raw JSON plus what the call cost, so the
 * caller can record the spend even when the JSON then fails validation. No
 * thinking budget is requested; any thinking tokens the API reports are billed
 * at the output rate, which is why they are added in.
 */
export async function extractWorkload(text: string): Promise<{
  raw: string;
  inputTokens: number;
  outputTokens: number;
}> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new IntakeError("disabled", "No Gemini key is configured.");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(
      `${ENDPOINT}/${INTAKE_MODEL_ID}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: INTAKE_INSTRUCTIONS }] },
          contents: [{ role: "user", parts: [{ text }] }],
          generationConfig: {
            temperature: 0,
            maxOutputTokens: MAX_OUTPUT_TOKENS,
            responseMimeType: "application/json",
            responseSchema: INTAKE_RESPONSE_SCHEMA,
          },
        }),
        signal: controller.signal,
        cache: "no-store",
      },
    );
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new IntakeError("timeout", "The reader took too long.");
    }
    throw new IntakeError("model-error", "The reader could not be reached.");
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    throw new IntakeError("model-error", `The reader returned ${response.status}.`);
  }

  const body = (await response.json()) as GeminiBody;
  const text_ = body.candidates?.[0]?.content?.parts
    ?.map((part) => part.text ?? "")
    .join("");

  if (!text_) {
    throw new IntakeError("invalid-output", "The reader returned nothing usable.");
  }

  const usage = body.usageMetadata ?? {};
  const inputTokens = Number(usage.promptTokenCount ?? 0);
  const outputTokens =
    Number(usage.candidatesTokenCount ?? 0) + Number(usage.thoughtsTokenCount ?? 0);

  return { raw: text_, inputTokens, outputTokens };
}
