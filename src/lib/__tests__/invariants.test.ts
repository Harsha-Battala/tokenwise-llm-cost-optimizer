/**
 * Invariants over generated workloads.
 *
 * The hand-written engine tests check cases I thought of. This one checks the
 * rules that must hold for any input, over a fixed seed so a failure can be
 * reproduced exactly. The full grid runs only with SWEEP=full, because 8,000
 * analyses are too slow for every push; the seeded run is small enough for CI.
 */

import { describe, expect, it } from "vitest";

import {
  analyseLine,
  isModelSuitable,
  rankModelOptions,
  sumLeverSavings,
  type LineResult,
  type WorkloadLine,
} from "@/lib/engine";
import { ALL_MODELS, TASK_TYPES, getModel } from "@/lib/pricing";

const SEED = 20261214;
const CASES = 400;

/** Small deterministic generator: same seed, same cases, every machine. */
function rng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

function pick<T>(random: () => number, items: readonly T[]): T {
  return items[Math.floor(random() * items.length)];
}

function logNumber(random: () => number, low: number, high: number): number {
  const exponent = Math.log10(low) + random() * (Math.log10(high) - Math.log10(low));
  return Math.round(10 ** exponent);
}

function generatedRoom(random: () => number, index: number): WorkloadLine {
  return {
    id: `case-${index}`,
    label: `case ${index}`,
    task: pick(random, TASK_TYPES),
    quality: pick(random, ["frontier", "strong", "cheapest"] as const),
    currentModelId: pick(random, ALL_MODELS).id,
    requestsPerMonth: logNumber(random, 1, 5_000_000),
    inputTokensPerRequest: logNumber(random, 1, 200_000),
    outputTokensPerRequest: logNumber(random, 0, 20_000) || 0,
    repeatedPrefixShare: pick(random, [0, 0.05, 0.25, 0.5, 0.8, 1]),
    batchableShare: pick(random, [0, 0.05, 0.25, 0.5, 0.8, 1]),
  };
}

function check(result: LineResult, line: WorkloadLine) {
  const label = `${line.task}/${line.quality}/${line.currentModelId}/${line.requestsPerMonth}/${line.inputTokensPerRequest}x${line.outputTokensPerRequest}/${line.repeatedPrefixShare}/${line.batchableShare}`;

  for (const value of [result.currentCost, result.finalCost, result.totalSavings]) {
    expect(Number.isFinite(value), `not finite: ${label}`).toBe(true);
  }

  // The plan never costs more than today, because staying put is a candidate.
  expect(result.finalCost).toBeLessThanOrEqual(result.currentCost + 1e-6);

  // The four levers are consecutive stages, so they must add up to the total.
  expect(sumLeverSavings(result.savings)).toBeCloseTo(result.totalSavings, 8);

  // Caching and batch are never a penalty. The model lever can be, in the one
  // documented case where a cache price makes a dearer model cheaper overall.
  expect(result.savings.caching).toBeGreaterThanOrEqual(-1e-9);
  expect(result.savings.batch).toBeGreaterThanOrEqual(-1e-9);

  if (result.savings.model < 0) {
    expect(result.totalSavings).toBeGreaterThan(0);
    expect(result.notes.join(" ")).toContain("costs more per token at list price");
  }

  // A routed plan is a whole plan, so it is never compared against one of its
  // own halves. A single-model plan must not cost more than the first option.
  // When the starting model is below the bar the plan keeps it on purpose and
  // says so, so the first row is the cheapest compliant model, not the plan.
  const options = rankModelOptions(line);
  const currentClearsBar = isModelSuitable(getModel(line.currentModelId), line);
  if (options.length > 0) {
    expect(result.finalCost).toBeLessThanOrEqual(options[0].monthlyCost + 1e-6);
    if (result.easyModelId === null && currentClearsBar) {
      expect(options[0].modelId).toBe(result.chosenModelId);
    }
  }
}

describe("engine invariants", () => {
  it("holds on 400 generated workloads", () => {
    const random = rng(SEED);
    for (let index = 0; index < CASES; index += 1) {
      const line = generatedRoom(random, index);
      check(analyseLine(line), line);
    }
  });

  it("holds on the same seed a second time, so a report is reproducible", () => {
    const first = analyseLine(generatedRoom(rng(SEED), 0));
    const second = analyseLine(generatedRoom(rng(SEED), 0));
    expect(second.finalCost).toBe(first.finalCost);
    expect(second.chosenModelId).toBe(first.chosenModelId);
  });

  const sweep = process.env.SWEEP === "full" ? it : it.skip;

  sweep("reports exact counts over the full grid", () => {
    const rows: {
      combos: number;
      worseThanToday: number;
      planOffFirstOption: number;
      sumDrift: number;
      negativeBatchOrCache: number;
      negativeModel: number;
    } = {
      combos: 0,
      worseThanToday: 0,
      planOffFirstOption: 0,
      sumDrift: 0,
      negativeBatchOrCache: 0,
      negativeModel: 0,
    };

    for (const task of TASK_TYPES) {
      for (const quality of ["frontier", "strong", "cheapest"] as const) {
        for (const model of ALL_MODELS) {
          for (const prefix of [0, 0.5, 1]) {
            for (const batch of [0, 0.5, 1]) {
              const line: WorkloadLine = {
                id: "sweep",
                label: "sweep",
                task,
                quality,
                currentModelId: model.id,
                requestsPerMonth: 40_000,
                inputTokensPerRequest: 2_500,
                outputTokensPerRequest: 400,
                repeatedPrefixShare: prefix,
                batchableShare: batch,
              };

              const result = analyseLine(line);
              rows.combos += 1;
              if (result.finalCost > result.currentCost + 1e-6) rows.worseThanToday += 1;
              if (Math.abs(sumLeverSavings(result.savings) - result.totalSavings) > 1e-8) {
                rows.sumDrift += 1;
              }
              if (result.savings.caching < -1e-9 || result.savings.batch < -1e-9) {
                rows.negativeBatchOrCache += 1;
              }
              if (result.savings.model < 0) rows.negativeModel += 1;
              const options = rankModelOptions(line);
              if (options.length > 0 && result.finalCost > options[0].monthlyCost + 1e-6) {
                rows.planOffFirstOption += 1;
              }
            }
          }
        }
      }
    }

    console.log("invariant sweep", JSON.stringify(rows));
    expect(rows.combos).toBe(6 * 3 * ALL_MODELS.length * 3 * 3);
    expect(rows.worseThanToday).toBe(0);
    expect(rows.planOffFirstOption).toBe(0);
    expect(rows.sumDrift).toBe(0);
    expect(rows.negativeBatchOrCache).toBe(0);
  }, 120_000);
});
