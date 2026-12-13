/**
 * Cost engine.
 *
 * Pure functions only: no network, no AI, no randomness. Every function here
 * can be run in a test or in the browser and returns the same answer.
 *
 * Levers are applied in a fixed order, and each stage is priced from the stage
 * before it. That is what keeps the per-lever breakdown honest: the savings
 * numbers are differences between consecutive stages, so they always add up to
 * the total and a dollar can never be counted twice.
 *
 *   1. Base model   a straight downgrade or a routing split, whichever prices
 *                   lower once that plan's own caching and batch are counted
 *   2. Caching      on the model chosen in step 1, where it pays at this rate
 *   3. Batch        on the share that can wait, as an alternative to caching
 *                   unless the provider documents that the two stack
 *   4. Meterline    a flat 20% off what is left
 *
 * The plan is chosen by the same cost function the top-three list uses, so the
 * recommendation is always the first row of its own list. On a tie the plan
 * that keeps today's setup wins, because switching model for the same bill is
 * churn. A model can be dearer per token and still win after its cache prices,
 * which shows up as a negative model bar with a note that says why.
 */

import {
  ALL_MODELS,
  getModel,
  tierFor,
  type ModelPricing,
  type QualityRequirement,
  type TaskType,
  type Tier,
} from "./pricing";

export interface WorkloadLine {
  id: string;
  label: string;
  task: TaskType;
  /** Model the team uses today for this line. */
  currentModelId: string;
  requestsPerMonth: number;
  inputTokensPerRequest: number;
  outputTokensPerRequest: number;
  /** Share of input tokens that repeat on every request (0 to 1). */
  repeatedPrefixShare: number;
  /** Share of requests that can wait for a batch result (0 to 1). */
  batchableShare: number;
  quality: QualityRequirement;
}

export interface EngineOptions {
  /** Share of cached prefix tokens that come back as cache reads. */
  cacheHitRate?: number;
  /** Share of easy requests that routing sends to a small model. */
  routingEasyShare?: number;
  /** Meterline's committed-use discount, applied last. */
  meterlineDiscount?: number;
}

export interface LeverSavings {
  model: number;
  caching: number;
  batch: number;
  meterline: number;
}

export interface LineResult {
  lineId: string;
  label: string;
  currentModelId: string;
  chosenModelId: string;
  easyModelId: string | null;
  currentCost: number;
  finalCost: number;
  totalSavings: number;
  savings: LeverSavings;
  notes: string[];
}

export interface EngineReport {
  lines: LineResult[];
  totals: {
    currentCost: number;
    finalCost: number;
    totalSavings: number;
    savings: LeverSavings;
  };
  options: Required<EngineOptions>;
}

export interface CostOptions {
  cache?: boolean;
  batch?: boolean;
  cacheHitRate?: number;
}

export const ENGINE_DEFAULTS = {
  cacheHitRate: 0.9,
  routingEasyShare: 0.7,
  meterlineDiscount: 0.2,
} as const;

const MILLION = 1_000_000;

function clampShare(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function clampCount(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return value;
}

function normalizeOptions(options: EngineOptions = {}): Required<EngineOptions> {
  return {
    cacheHitRate: clampShare(options.cacheHitRate ?? ENGINE_DEFAULTS.cacheHitRate),
    routingEasyShare: clampShare(
      options.routingEasyShare ?? ENGINE_DEFAULTS.routingEasyShare,
    ),
    meterlineDiscount: clampShare(
      options.meterlineDiscount ?? ENGINE_DEFAULTS.meterlineDiscount,
    ),
  };
}

/**
 * Cost of running a number of requests on one model.
 *
 * Caching splits only the repeated-prefix share of input tokens. At the assumed
 * hit rate those tokens are billed as cache reads, and the rest as cache
 * writes. The output tokens are never cached, because the response is new text.
 *
 * Passing cache and batch together is a raw what-if: this function multiplies
 * both discounts. The planner never does that for a provider that has not
 * documented stacking, because it picks the better of the two instead.
 */
function costOnModel(
  model: ModelPricing,
  line: WorkloadLine,
  requests: number,
  cache: boolean,
  batch: boolean,
  cacheHitRate: number,
): number {
  const requestCount = clampCount(requests);
  if (requestCount === 0) return 0;

  const inputTokens = clampCount(line.inputTokensPerRequest);
  const outputTokens = clampCount(line.outputTokensPerRequest);
  const hitRate = clampShare(cacheHitRate);

  let inputCost: number;
  if (cache && model.caching) {
    const cachedTokens = inputTokens * clampShare(line.repeatedPrefixShare);
    const plainTokens = inputTokens - cachedTokens;
    const cachedTokenPrice =
      hitRate * model.cacheReadPerMTok + (1 - hitRate) * model.cacheWritePerMTok;
    inputCost =
      (plainTokens * model.inputPerMTok + cachedTokens * cachedTokenPrice) / MILLION;
  } else {
    inputCost = (inputTokens * model.inputPerMTok) / MILLION;
  }

  const outputCost = (outputTokens * model.outputPerMTok) / MILLION;
  let cost = (inputCost + outputCost) * requestCount;

  if (batch && model.batching) {
    const share = clampShare(line.batchableShare);
    cost = cost * (1 - share) + cost * share * (1 - model.batchDiscount);
  }

  return cost;
}

/** Cost of one line on a single model, with whichever levers you pass in. */
export function estimateLineCost(
  modelId: string,
  line: WorkloadLine,
  options: CostOptions = {},
): number {
  const hitRate = clampShare(options.cacheHitRate ?? ENGINE_DEFAULTS.cacheHitRate);
  return costOnModel(
    getModel(modelId),
    line,
    line.requestsPerMonth,
    options.cache ?? false,
    options.batch ?? false,
    hitRate,
  );
}

function allowedTiers(
  requirement: QualityRequirement,
  task: TaskType,
): readonly Tier[] {
  if (requirement === "frontier") return [1];
  if (requirement === "strong") return [1, 2];
  // Cheapest that works, except agentic work, which must not drop below tier 2.
  return task === "agentic" ? [1, 2] : [1, 2, 3];
}

export function isModelSuitable(model: ModelPricing, line: WorkloadLine): boolean {
  return allowedTiers(line.quality, line.task).includes(tierFor(model, line.task));
}

/** Cheapest model that could take the easy share of a routed line. */
function cheapestEasyModel(line: WorkloadLine): ModelPricing {
  const maxTier: Tier = line.task === "agentic" ? 2 : 3;
  const candidates = ALL_MODELS.filter(
    (model) => tierFor(model, line.task) <= maxTier,
  );
  return candidates.reduce((best, model) => {
    const cost = estimateLineCost(model.id, line);
    const bestCost = estimateLineCost(best.id, line);
    if (cost < bestCost) return model;
    if (cost > bestCost) return best;
    return model.id < best.id ? model : best;
  });
}

interface Plan {
  primaryModelId: string;
  easyModelId: string | null;
  /** Share of requests that go to the easy model. */
  easyShare: number;
  routed: boolean;
}

const EPSILON = 1e-9;

/** The four ways the two optional levers can be switched on. */
const LEVER_COMBOS = [
  { cache: false, batch: false },
  { cache: true, batch: false },
  { cache: false, batch: true },
  { cache: true, batch: true },
] as const;

type LeverCombo = (typeof LEVER_COMBOS)[number];

interface Candidate {
  plan: Plan;
  cache: boolean;
  batch: boolean;
  /** Cost with those levers, before the Meterline discount. */
  cost: number;
}

function planCost(
  plan: Plan,
  line: WorkloadLine,
  options: Required<EngineOptions>,
  cache: boolean,
  batch: boolean,
): number {
  const requests = clampCount(line.requestsPerMonth);
  const easyShare = plan.easyModelId ? clampShare(plan.easyShare) : 0;
  const primaryRequests = requests * (1 - easyShare);
  const easyRequests = requests * easyShare;

  let total = costOnModel(
    getModel(plan.primaryModelId),
    line,
    primaryRequests,
    cache,
    batch,
    options.cacheHitRate,
  );

  if (plan.easyModelId) {
    total += costOnModel(
      getModel(plan.easyModelId),
      line,
      easyRequests,
      cache,
      batch,
      options.cacheHitRate,
    );
  }

  return total;
}

/**
 * Where a provider has not documented that its batch discount still applies to
 * cached tokens, the two levers cannot be multiplied together: one token can
 * take the cache price or the batch price, not both.
 */
function comboAllowed(plan: Plan, combo: LeverCombo): boolean {
  if (!combo.cache || !combo.batch) return true;
  if (!getModel(plan.primaryModelId).batchStacksWithCaching) return false;
  if (plan.easyModelId && !getModel(plan.easyModelId).batchStacksWithCaching) {
    return false;
  }
  return true;
}

function candidatesFor(
  plan: Plan,
  line: WorkloadLine,
  options: Required<EngineOptions>,
): Candidate[] {
  return LEVER_COMBOS.filter((combo) => comboAllowed(plan, combo)).map(
    (combo) => ({
      plan,
      cache: combo.cache,
      batch: combo.batch,
      cost: planCost(plan, line, options, combo.cache, combo.batch),
    }),
  );
}

function samePlan(a: Plan, b: Plan): boolean {
  return (
    a.primaryModelId === b.primaryModelId && a.easyModelId === b.easyModelId
  );
}

/**
 * The cheapest allowed plan wins. On an exact tie the plan that keeps today's
 * setup wins, because switching model for the same bill is churn. A stable id
 * order is the last resort, so two runs over the same input agree.
 */
function betterChoice(
  candidate: Candidate,
  best: Candidate,
  currentPlan: Plan,
): boolean {
  if (candidate.cost < best.cost - EPSILON) return true;
  if (candidate.cost > best.cost + EPSILON) return false;

  const candidateIsCurrent = samePlan(candidate.plan, currentPlan);
  const bestIsCurrent = samePlan(best.plan, currentPlan);
  if (candidateIsCurrent !== bestIsCurrent) return candidateIsCurrent;

  return candidate.plan.primaryModelId < best.plan.primaryModelId;
}

function buildNotes(
  line: WorkloadLine,
  plan: Plan,
  chosen: ModelPricing,
  currentCost: number,
  baseCost: number,
): string[] {
  const notes: string[] = [];
  const qualityPhrase =
    line.quality === "frontier"
      ? "the frontier quality bar"
      : line.quality === "strong"
        ? "the strong quality bar"
        : "a workable standard";

  const currentModel = getModel(line.currentModelId);
  const currentClearsBar = isModelSuitable(currentModel, line);

  if (!currentClearsBar) {
    notes.push(
      `${currentModel.displayName} does not clear ${qualityPhrase} you set, so keeping it does not meet your requirement. The options below are models that do.`,
    );
  }

  if (plan.routed && plan.easyModelId) {
    const easy = getModel(plan.easyModelId);
    const easyPercent = Math.round(clampShare(plan.easyShare) * 100);
    notes.push(
      `Routing wins here: ${easyPercent}% of this traffic does not need ${qualityPhrase}, so it goes to ${easy.displayName}.`,
    );
  } else if (chosen.id !== line.currentModelId) {
    notes.push(
      `Moved to ${chosen.displayName}, the cheapest way to run this line that still clears ${qualityPhrase}.`,
    );
  } else if (baseCost >= currentCost - EPSILON && currentClearsBar) {
    notes.push(
      "No cheaper model that clears the bar beats your current one, so the model lever saves nothing.",
    );
  }

  // A model can be dearer per token and still win once its cache and batch
  // prices are counted. Say that out loud instead of hiding a negative bar.
  if (chosen.id !== line.currentModelId && baseCost > currentCost + EPSILON) {
    notes.push(
      `${chosen.displayName} costs more per token at list price. Its cheaper caching and batch prices are what make the plan cheaper overall.`,
    );
  }

  if (!chosen.caching) {
    notes.push(`${chosen.displayName} has no published prompt caching price, so caching is not counted.`);
  }
  if (!chosen.batching) {
    notes.push("No batch discount is published for this model, so batch is not counted.");
  }

  return notes;
}

export function analyseLine(
  line: WorkloadLine,
  options: EngineOptions = {},
): LineResult {
  const resolved = normalizeOptions(options);
  const currentCost = estimateLineCost(line.currentModelId, line, {
    cacheHitRate: resolved.cacheHitRate,
  });

  const currentPlan: Plan = {
    primaryModelId: line.currentModelId,
    easyModelId: null,
    easyShare: 0,
    routed: false,
  };

  // Every plan is priced with the same rules and the same levers, so the plan
  // shown is always the cheapest thing in its own top-three list. Doing nothing
  // is one of the candidates, which is why the bill can never go up.
  const candidates: Candidate[] = candidatesFor(currentPlan, line, resolved);

  for (const model of ALL_MODELS) {
    if (model.id === line.currentModelId || !isModelSuitable(model, line)) {
      continue;
    }
    const downgradePlan: Plan = {
      primaryModelId: model.id,
      easyModelId: null,
      easyShare: 0,
      routed: false,
    };
    candidates.push(...candidatesFor(downgradePlan, line, resolved));
  }

  if (line.quality !== "cheapest") {
    const easy = cheapestEasyModel(line);
    if (easy.id !== line.currentModelId) {
      const routingPlan: Plan = {
        primaryModelId: line.currentModelId,
        easyModelId: easy.id,
        easyShare: resolved.routingEasyShare,
        routed: true,
      };
      candidates.push(...candidatesFor(routingPlan, line, resolved));
    }
  }

  let best = candidates[0];
  for (const candidate of candidates.slice(1)) {
    if (betterChoice(candidate, best, currentPlan)) best = candidate;
  }

  // Never claim a saving that makes the bill bigger.
  if (best.cost > currentCost + EPSILON) {
    best = { plan: currentPlan, cache: false, batch: false, cost: currentCost };
  }

  const plan = best.plan;
  const baseCost = planCost(plan, line, resolved, false, false);
  const afterCaching = best.cache
    ? planCost(plan, line, resolved, true, false)
    : baseCost;
  const afterBatch = planCost(plan, line, resolved, best.cache, best.batch);

  // Lever 4: the Meterline discount comes off whatever is left.
  const finalCost = afterBatch * (1 - resolved.meterlineDiscount);

  const chosenModel = getModel(plan.primaryModelId);
  const notes = buildNotes(line, plan, chosenModel, currentCost, baseCost);

  if (
    chosenModel.caching &&
    !best.cache &&
    planCost(plan, line, resolved, true, false) > baseCost + EPSILON
  ) {
    notes.push(
      "Caching would cost more than it saves at this hit rate, so it is not counted.",
    );
  }

  if (chosenModel.caching && !best.cache && best.batch && !chosenModel.batchStacksWithCaching) {
    notes.push(
      "This provider does not document batch stacking with caching, so the two are priced as alternatives and batch wins for this line.",
    );
  }

  const savings: LeverSavings = {
    model: currentCost - baseCost,
    caching: baseCost - afterCaching,
    batch: afterCaching - afterBatch,
    meterline: afterBatch - finalCost,
  };

  return {
    lineId: line.id,
    label: line.label,
    currentModelId: line.currentModelId,
    chosenModelId: plan.primaryModelId,
    easyModelId: plan.easyModelId,
    currentCost,
    finalCost,
    totalSavings: currentCost - finalCost,
    savings,
    notes,
  };
}

export function analyseWorkload(
  lines: readonly WorkloadLine[],
  options: EngineOptions = {},
): EngineReport {
  const resolved = normalizeOptions(options);
  const results = lines.map((line) => analyseLine(line, resolved));

  const totals = results.reduce(
    (sum, result) => ({
      currentCost: sum.currentCost + result.currentCost,
      finalCost: sum.finalCost + result.finalCost,
      totalSavings: sum.totalSavings + result.totalSavings,
      savings: {
        model: sum.savings.model + result.savings.model,
        caching: sum.savings.caching + result.savings.caching,
        batch: sum.savings.batch + result.savings.batch,
        meterline: sum.savings.meterline + result.savings.meterline,
      },
    }),
    {
      currentCost: 0,
      finalCost: 0,
      totalSavings: 0,
      savings: { model: 0, caching: 0, batch: 0, meterline: 0 },
    },
  );

  return { lines: results, totals, options: resolved };
}

export function sumLeverSavings(savings: LeverSavings): number {
  return savings.model + savings.caching + savings.batch + savings.meterline;
}

/**
 * The model lever is a downgrade or a routing split on each line, never both.
 * The report shows them as separate bars, so this splits the model saving by
 * the plan each line actually took. The two parts always add up to the model
 * total, because every line does one or the other.
 */
export function splitModelSavings(lines: readonly LineResult[]): {
  downgrade: number;
  routing: number;
} {
  return lines.reduce(
    (split, line) => {
      if (line.easyModelId) {
        split.routing += line.savings.model;
      } else {
        split.downgrade += line.savings.model;
      }
      return split;
    },
    { downgrade: 0, routing: 0 },
  );
}

export interface RankedOption {
  modelId: string;
  monthlyCost: number;
  tier: Tier;
}

/**
 * The cheapest models that clear this line's quality bar, priced the same way
 * the plan is priced: the best allowed combination of caching and batch, then
 * the Meterline rate. Because the plan is chosen with this same function of
 * cost, the recommended model is always the first row of its own list.
 */
export function rankModelOptions(
  line: WorkloadLine,
  limit = 3,
): RankedOption[] {
  const resolved = normalizeOptions();

  return ALL_MODELS.filter((model) => isModelSuitable(model, line))
    .map((model) => {
      const plan: Plan = {
        primaryModelId: model.id,
        easyModelId: null,
        easyShare: 0,
        routed: false,
      };
      const best = candidatesFor(plan, line, resolved).reduce((lowest, combo) =>
        combo.cost < lowest.cost ? combo : lowest,
      );

      return {
        modelId: model.id,
        tier: tierFor(model, line.task),
        monthlyCost: best.cost * (1 - resolved.meterlineDiscount),
      };
    })
    .sort((a, b) => {
      if (Math.abs(a.monthlyCost - b.monthlyCost) > EPSILON) {
        return a.monthlyCost - b.monthlyCost;
      }
      if (a.modelId === line.currentModelId) return -1;
      if (b.modelId === line.currentModelId) return 1;
      return a.modelId.localeCompare(b.modelId);
    })
    .slice(0, limit);
}

export type SavingsVerdict = "efficient" | "normal" | "high";

/**
 * The honest headline switch. Under $50 a month, or under 5% of spend, is not
 * a win worth celebrating. Over $1,000 a month is where a real conversation
 * about Meterline makes sense.
 */
export function classifySavings(
  totalSavings: number,
  currentCost: number,
): SavingsVerdict {
  if (currentCost <= 0 || totalSavings <= 0) return "efficient";
  if (totalSavings < 50 || totalSavings / currentCost < 0.05) return "efficient";
  if (totalSavings > 1000) return "high";
  return "normal";
}
