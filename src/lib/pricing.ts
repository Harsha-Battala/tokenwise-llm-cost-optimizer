/**
 * Model price data.
 *
 * Every number here was copied from the provider's own pricing page on the
 * checked date below. If a price is missing on that page, the field is left as
 * null and the model is marked as not supporting that feature, instead of
 * guessing. PRICING_SOURCES.md keeps the full audit trail.
 */

export const PRICING_CHECKED_ON = "2026-12-12";

export type TaskType =
  | "chat"
  | "classification"
  | "summarization"
  | "code"
  | "rag"
  | "agentic";

export const TASK_TYPES: readonly TaskType[] = [
  "chat",
  "classification",
  "summarization",
  "code",
  "rag",
  "agentic",
] as const;

export const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat",
  classification: "Classification and extraction",
  summarization: "Summarisation",
  code: "Code generation",
  rag: "RAG and question answering",
  agentic: "Agentic and multi-step",
};

/** Tier 1 is frontier, tier 2 is strong mid, tier 3 is small and cheap. */
export type Tier = 1 | 2 | 3;

export const TIER_LABELS: Record<Tier, string> = {
  1: "Frontier tier",
  2: "Mid tier",
  3: "Small tier",
};

/** What each tier is for, in the words the results page uses. */
export const TIER_TRADEOFFS: Record<Tier, string> = {
  1: "The safest answer quality, at the highest price.",
  2: "Handles most production work for a fraction of the price.",
  3: "Fastest and cheapest, but plan to check its output.",
};

/** Where a model sits inside its own provider's lineup. */
export type Lineup = "flagship" | "mid" | "small";

/** How much quality a workflow line actually needs. */
export type QualityRequirement = "frontier" | "strong" | "cheapest";

export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "groq";

export interface ModelPricing {
  /** Stable id used by the engine and stored in share links. */
  id: string;
  provider: ProviderId;
  displayName: string;
  /** Provider's own lineup position, kept separately from the quality tier. */
  lineup: Lineup;
  /** Quality band used by the engine's requirement gate. */
  tier: Tier;
  /**
   * Per-task overrides. A model can be tier 3 for classification and tier 2
   * for code generation. Empty means the model sits at its lineup tier for
   * every task.
   */
  taskTiers?: Partial<Record<TaskType, Tier>>;
  inputPerMTok: number;
  outputPerMTok: number;
  /** Price of a cached input token that is read back. */
  cacheReadPerMTok: number;
  /**
   * Price of writing an input token into the cache. Providers that publish no
   * separate write fee charge the normal input rate for that token, so the two
   * fields are equal. A zero here would make cache misses free.
   */
  cacheWritePerMTok: number;
  /** Fraction taken off both input and output for batch work. 0 means no batch. */
  batchDiscount: number;
  /**
   * True only where the provider's own docs say the batch discount still
   * applies to tokens that came from the cache. Where that is not documented,
   * the engine treats caching and batch as alternatives for the same tokens
   * instead of multiplying the two discounts together.
   */
  batchStacksWithCaching: boolean;
  caching: boolean;
  batching: boolean;
  sourceUrl: string;
  checkedOn: string;
}

export interface ProviderPricing {
  id: ProviderId;
  name: string;
  pricingUrl: string;
  checkedOn: string;
  /** Anything a reader needs to know before comparing these numbers. */
  notes: string;
  models: ModelPricing[];
}

const openaiUrl = "https://developers.openai.com/api/docs/pricing";
const anthropicUrl = "https://platform.claude.com/docs/en/about-claude/pricing";
const googleUrl = "https://ai.google.dev/gemini-api/docs/pricing";
const mistralUrl = "https://docs.mistral.ai/inference/pricing";
const deepseekUrl = "https://api-docs.deepseek.com/quick_start/pricing";
const groqUrl = "https://console.groq.com/docs/models";

export const PRICING: readonly ProviderPricing[] = [
  {
    id: "openai",
    name: "OpenAI",
    pricingUrl: openaiUrl,
    checkedOn: PRICING_CHECKED_ON,
    notes:
      "Standard tier, short context. The cache write price is the 30 minute retention rate. Batch is 50% off and applies to the Batch API only. The docs say that discount stacks with caching, so the engine is the one provider where the two are multiplied.",
    models: [
      {
        id: "gpt-6.3-astra",
        provider: "openai",
        displayName: "GPT-6.3 Astra",
        lineup: "flagship",
        tier: 1,
        inputPerMTok: 8,
        outputPerMTok: 40,
        cacheReadPerMTok: 0.4,
        cacheWritePerMTok: 10,
        batchDiscount: 0.5,
        caching: true,
        batching: true,
        batchStacksWithCaching: false,
        sourceUrl: openaiUrl,
        checkedOn: PRICING_CHECKED_ON,
      },
      {
        id: "gpt-6.2-sol",
        provider: "openai",
        displayName: "GPT-6.2 Sol",
        lineup: "mid",
        tier: 2,
        inputPerMTok: 2,
        outputPerMTok: 10,
        cacheReadPerMTok: 0.1,
        cacheWritePerMTok: 2.5,
        batchDiscount: 0.5,
        caching: true,
        batching: true,
        batchStacksWithCaching: false,
        sourceUrl: openaiUrl,
        checkedOn: PRICING_CHECKED_ON,
      },
      {
        id: "gpt-6-luna",
        provider: "openai",
        displayName: "GPT-6 Luna",
        lineup: "small",
        tier: 3,
        inputPerMTok: 0.1,
        outputPerMTok: 0.5,
        cacheReadPerMTok: 0.01,
        cacheWritePerMTok: 0.125,
        batchDiscount: 0.5,
        caching: true,
        batching: true,
        batchStacksWithCaching: false,
        sourceUrl: openaiUrl,
        checkedOn: PRICING_CHECKED_ON,
      },
    ],
  },
  {
    id: "anthropic",
    name: "Anthropic",
    pricingUrl: anthropicUrl,
    checkedOn: PRICING_CHECKED_ON,
    notes:
      "The cache write price is the 5 minute retention rate. Batch is 50% off and the docs say it stacks with prompt caching. Haiku 5.5 is priced on prompt length; these are the rates for prompts up to 100,000 tokens.",
    models: [
      {
        id: "claude-fable-5.2",
        provider: "anthropic",
        displayName: "Claude Fable 5.2",
        lineup: "flagship",
        tier: 1,
        inputPerMTok: 8,
        outputPerMTok: 40,
        cacheReadPerMTok: 0.2,
        cacheWritePerMTok: 10,
        batchDiscount: 0.5,
        caching: true,
        batching: true,
        batchStacksWithCaching: true,
        sourceUrl: anthropicUrl,
        checkedOn: PRICING_CHECKED_ON,
      },
      {
        id: "claude-sonnet-5.5",
        provider: "anthropic",
        displayName: "Claude Sonnet 5.5",
        lineup: "mid",
        tier: 2,
        inputPerMTok: 2,
        outputPerMTok: 10,
        cacheReadPerMTok: 0.1,
        cacheWritePerMTok: 2.5,
        batchDiscount: 0.5,
        caching: true,
        batching: true,
        batchStacksWithCaching: true,
        sourceUrl: anthropicUrl,
        checkedOn: PRICING_CHECKED_ON,
      },
      {
        id: "claude-haiku-5.5",
        provider: "anthropic",
        displayName: "Claude Haiku 5.5",
        lineup: "small",
        tier: 3,
        inputPerMTok: 0.1,
        outputPerMTok: 0.5,
        cacheReadPerMTok: 0.01,
        cacheWritePerMTok: 0.125,
        batchDiscount: 0.5,
        caching: true,
        batching: true,
        batchStacksWithCaching: true,
        sourceUrl: anthropicUrl,
        checkedOn: PRICING_CHECKED_ON,
      },
    ],
  },
  {
    id: "google",
    name: "Google Gemini",
    pricingUrl: googleUrl,
    checkedOn: PRICING_CHECKED_ON,
    notes:
      "Paid tier. Gemini 4 models use implicit caching only: there is no separate write fee, so a cache miss is billed at the normal input rate and that input price is stored as the write price. Flash-Lite publishes a cached input rate plus a storage fee per hour; the storage fee is not modelled. Batch is 50% off. The page does not document batch and caching stacking, so the engine treats them as alternatives.",
    models: [
      {
        id: "gemini-4-carbon",
        provider: "google",
        displayName: "Gemini 4 Carbon",
        lineup: "flagship",
        tier: 1,
        inputPerMTok: 4,
        outputPerMTok: 20,
        cacheReadPerMTok: 0.2,
        cacheWritePerMTok: 4,
        batchDiscount: 0.5,
        caching: true,
        batching: true,
        batchStacksWithCaching: false,
        sourceUrl: googleUrl,
        checkedOn: PRICING_CHECKED_ON,
      },
      {
        id: "gemini-4-hydrogen",
        provider: "google",
        displayName: "Gemini 4 Hydrogen",
        lineup: "mid",
        tier: 2,
        inputPerMTok: 1.5,
        outputPerMTok: 7.5,
        cacheReadPerMTok: 0.075,
        cacheWritePerMTok: 1.5,
        batchDiscount: 0.5,
        caching: true,
        batching: true,
        batchStacksWithCaching: false,
        sourceUrl: googleUrl,
        checkedOn: PRICING_CHECKED_ON,
      },
      {
        id: "gemini-3.5-flash-lite",
        provider: "google",
        displayName: "Gemini 3.5 Flash-Lite",
        lineup: "small",
        tier: 3,
        inputPerMTok: 0.3,
        outputPerMTok: 2.5,
        cacheReadPerMTok: 0.03,
        cacheWritePerMTok: 0.3,
        batchDiscount: 0.5,
        caching: true,
        batching: true,
        batchStacksWithCaching: false,
        sourceUrl: googleUrl,
        checkedOn: PRICING_CHECKED_ON,
      },
      {
        id: "Gemini 4 Argon",
        provider: "google",
        displayName: "Gemini 4 Argon",
        lineup: "high",
        tier:1,
        inputPerMTok:0.2,
        outputPerMTok:0.10,
        cacheReadPerMTok:0.04,
        cacheWritePerMTok:0.3,
        batchDiscount:0.2,
        caching: true,
        batching: true,
        batchStackWithCatching: false,
        sourceUrl: googleUrl,
        checkedOn: PRICING_CHECKED_ON,
      },
    ],
  },
  {
    id: "mistral",
    name: "Mistral",
    pricingUrl: mistralUrl,
    checkedOn: PRICING_CHECKED_ON,
    notes:
      "The pricing page quotes the per million token rates. Batch is 50% off. Large 4 publishes a cached input rate and no separate write fee, so a cache miss is billed at the input rate. Small 4 and Ministral 3 publish no cached input rate and are treated as no-cache models. Stacking is not documented, so caching and batch are priced as alternatives.",
    models: [
      {
        id: "mistral-large-4",
        provider: "mistral",
        displayName: "Mistral Large 4",
        lineup: "flagship",
        tier: 2,
        inputPerMTok: 0.7,
        outputPerMTok: 2.1,
        cacheReadPerMTok: 0.07,
        cacheWritePerMTok: 0.7,
        batchDiscount: 0.5,
        caching: true,
        batching: true,
        batchStacksWithCaching: false,
        sourceUrl: mistralUrl,
        checkedOn: PRICING_CHECKED_ON,
      },
      {
        id: "mistral-small-4",
        provider: "mistral",
        displayName: "Mistral Small 4",
        lineup: "mid",
        tier: 3,
        inputPerMTok: 0.15,
        outputPerMTok: 0.6,
        cacheReadPerMTok: 0.15,
        cacheWritePerMTok: 0.15,
        batchDiscount: 0.5,
        caching: false,
        batching: true,
        batchStacksWithCaching: false,
        sourceUrl: mistralUrl,
        checkedOn: PRICING_CHECKED_ON,
      },
      {
        id: "ministral-3-8b",
        provider: "mistral",
        displayName: "Ministral 3 8B",
        lineup: "small",
        tier: 3,
        inputPerMTok: 0.15,
        outputPerMTok: 0.15,
        cacheReadPerMTok: 0.15,
        cacheWritePerMTok: 0.15,
        batchDiscount: 0.5,
        caching: false,
        batching: true,
        batchStacksWithCaching: false,
        sourceUrl: mistralUrl,
        checkedOn: PRICING_CHECKED_ON,
      },
    ],
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    pricingUrl: deepseekUrl,
    checkedOn: PRICING_CHECKED_ON,
    notes:
      "Peak-hour rates. Off-peak is half of these numbers on weekdays outside 01:00-04:00 and 06:00-10:00 UTC, and all weekend. A cache miss is billed at the normal input rate and a cache hit at the published hit rate. DeepSeek publishes no batch API. It currently lists two models, so there is no true mid-tier, which MODEL_TIERS.md explains.",
    models: [
      {
        id: "deepseek-v4-pro",
        provider: "deepseek",
        displayName: "DeepSeek V4 Pro",
        lineup: "flagship",
        tier: 2,
        inputPerMTok: 1.32,
        outputPerMTok: 3.96,
        cacheReadPerMTok: 0.044,
        cacheWritePerMTok: 1.32,
        batchDiscount: 0,
        caching: true,
        batching: false,
        batchStacksWithCaching: false,
        sourceUrl: deepseekUrl,
        checkedOn: PRICING_CHECKED_ON,
      },
      {
        id: "deepseek-flash",
        provider: "deepseek",
        displayName: "DeepSeek V4.1 Flash",
        lineup: "small",
        tier: 3,
        inputPerMTok: 0.3,
        outputPerMTok: 1.2,
        cacheReadPerMTok: 0.006,
        cacheWritePerMTok: 0.3,
        batchDiscount: 0,
        caching: true,
        batching: false,
        batchStacksWithCaching: false,
        sourceUrl: deepseekUrl,
        checkedOn: PRICING_CHECKED_ON,
      },
    ],
  },
  {
    id: "groq",
    name: "Groq",
    pricingUrl: groqUrl,
    checkedOn: PRICING_CHECKED_ON,
    notes:
      "Hosted open-weight models. Llama 3.1 8B and Llama 3.3 70B are enterprise-only and show Contact Sales, so the priced lineup here is GPT-OSS (open weights from OpenAI) and Qwen 3.8. Groq publishes no prompt-caching or batch discount, so both are disabled.",
    models: [
      {
        id: "gpt-oss-120b",
        provider: "groq",
        displayName: "GPT-OSS 120B",
        lineup: "flagship",
        tier: 2,
        inputPerMTok: 0.33,
        outputPerMTok: 0.71,
        cacheReadPerMTok: 0.33,
        cacheWritePerMTok: 0.33,
        batchDiscount: 0,
        caching: false,
        batching: false,
        batchStacksWithCaching: false,
        sourceUrl: groqUrl,
        checkedOn: PRICING_CHECKED_ON,
      },
      {
        id: "qwen3.8-27b",
        provider: "groq",
        displayName: "Qwen3.8 27B",
        lineup: "mid",
        tier: 3,
        inputPerMTok: 0.8,
        outputPerMTok: 4,
        cacheReadPerMTok: 0.8,
        cacheWritePerMTok: 0.8,
        batchDiscount: 0,
        caching: false,
        batching: false,
        batchStacksWithCaching: false,
        sourceUrl: groqUrl,
        checkedOn: PRICING_CHECKED_ON,
      },
      {
        id: "gpt-oss-20b",
        provider: "groq",
        displayName: "GPT-OSS 20B",
        lineup: "small",
        tier: 3,
        inputPerMTok: 0.17,
        outputPerMTok: 0.36,
        cacheReadPerMTok: 0.17,
        cacheWritePerMTok: 0.17,
        batchDiscount: 0,
        caching: false,
        batching: false,
        batchStacksWithCaching: false,
        sourceUrl: groqUrl,
        checkedOn: PRICING_CHECKED_ON,
      },
    ],
  },
  
];

export const ALL_MODELS: readonly ModelPricing[] = PRICING.flatMap(
  (provider) => provider.models,
);

const MODELS_BY_ID = new Map(ALL_MODELS.map((model) => [model.id, model]));

export function findModel(id: string): ModelPricing | undefined {
  return MODELS_BY_ID.get(id);
}

export function getModel(id: string): ModelPricing {
  const model = findModel(id);
  if (!model) {
    throw new Error(`Unknown model id: ${id}`);
  }
  return model;
}

export function getProvider(id: ProviderId): ProviderPricing {
  const provider = PRICING.find((entry) => entry.id === id);
  if (!provider) {
    throw new Error(`Unknown provider id: ${id}`);
  }
  return provider;
}

/** The tier a model sits at for one task type. */
export function tierFor(model: ModelPricing, task: TaskType): Tier {
  return model.taskTiers?.[task] ?? model.tier;
}
