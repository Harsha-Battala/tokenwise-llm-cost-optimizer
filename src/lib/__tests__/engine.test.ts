import { describe, expect, it } from "vitest";

import {
  ENGINE_DEFAULTS,
  analyseLine,
  analyseWorkload,
  classifySavings,
  estimateLineCost,
  rankModelOptions,
  splitModelSavings,
  sumLeverSavings,
  type WorkloadLine,
} from "@/lib/engine";
import { ALL_MODELS, PRICING, findModel, getModel, tierFor } from "@/lib/pricing";

const baseLine: WorkloadLine = {
  id: "line-1",
  label: "Support chat",
  task: "chat",
  currentModelId: "gpt-6.2-sol",
  requestsPerMonth: 1_000,
  inputTokensPerRequest: 1_000,
  outputTokensPerRequest: 500,
  repeatedPrefixShare: 0,
  batchableShare: 0,
  quality: "cheapest",
};

function line(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return { ...baseLine, ...overrides };
}

describe("current cost", () => {
  it("prices requests times input and output tokens per million", () => {
    // 1,000 requests of 1,000 input and 500 output on GPT-6.2 Sol ($2 / $10).
    const result = analyseLine(line({ currentModelId: "gpt-6.2-sol" }));

    expect(result.currentCost).toBeCloseTo(7, 10);
  });

  it("returns zero for a line with no requests", () => {
    const result = analyseLine(line({ requestsPerMonth: 0 }));

    expect(result.currentCost).toBe(0);
    expect(result.totalSavings).toBe(0);
    expect(result.savings.model).toBe(0);
    expect(result.savings.caching).toBe(0);
    expect(result.savings.batch).toBe(0);
  });
});

describe("downgrade", () => {
  it("picks the cheapest model that still meets the quality requirement", () => {
    const strongLine = line({
      currentModelId: "gpt-6.3-astra",
      quality: "strong",
    });

    const result = analyseLine(strongLine);

    expect(result.chosenModelId).toBe("gpt-oss-120b");
    expect(result.easyModelId).toBeNull();
    expect(result.savings.model).toBeGreaterThan(0);

    // Nothing in tier 1 or 2 is cheaper for this token mix.
    const chosenCost = estimateLineCost(result.chosenModelId, strongLine);
    for (const model of ALL_MODELS) {
      if (tierFor(model, strongLine.task) <= 2) {
        expect(estimateLineCost(model.id, strongLine)).toBeGreaterThanOrEqual(
          chosenCost - 1e-12,
        );
      }
    }
  });

  it("routes the easy share when that saves more than a full downgrade", () => {
    // Frontier lines can only downgrade to another tier 1 model, so sending
    // most traffic to a small model and keeping the hard requests on Astra wins.
    const frontierLine = line({
      currentModelId: "gpt-6.3-astra",
      quality: "frontier",
    });

    const result = analyseLine(frontierLine);

    expect(result.easyModelId).toBe("ministral-3-8b");
    expect(result.chosenModelId).toBe("gpt-6.3-astra");
    expect(result.savings.model).toBeGreaterThan(0);
    expect(result.notes.join(" ")).toContain("70%");
  });

  it("says so when no cheaper model beats the current one", () => {
    const result = analyseLine(
      line({ currentModelId: "ministral-3-8b", quality: "cheapest" }),
    );

    expect(result.chosenModelId).toBe("ministral-3-8b");
    expect(result.savings.model).toBe(0);
    expect(result.notes.join(" ")).toContain(
      "No cheaper model that clears the bar beats your current one",
    );
  });
});

describe("caching", () => {
  it("uses the model's real cache read and write prices", () => {
    // 1M input tokens on Claude Sonnet 5.5 ($2 input, $0.10 read, $2.50 write).
    // At a 90% hit rate the cached token costs 0.9 * 0.10 + 0.1 * 2.50 = $0.34,
    // so caching saves $1.66 against the $2 uncached price.
    const cacheLine = line({
      currentModelId: "claude-sonnet-5.5",
      requestsPerMonth: 1,
      inputTokensPerRequest: 1_000_000,
      outputTokensPerRequest: 0,
      repeatedPrefixShare: 1,
    });

    const uncached = estimateLineCost("claude-sonnet-5.5", cacheLine);
    const cached = estimateLineCost("claude-sonnet-5.5", cacheLine, { cache: true });

    expect(uncached).toBeCloseTo(2, 10);
    expect(cached).toBeCloseTo(0.34, 10);
    expect(uncached - cached).toBeCloseTo(1.66, 10);
  });

  it("counts nothing when the line has no repeated prefix", () => {
    const noPrefix = line({
      currentModelId: "gpt-6.3-astra",
      repeatedPrefixShare: 0,
    });

    const result = analyseLine(noPrefix);

    expect(result.savings.caching).toBe(0);
  });

  it("counts nothing for a provider with no published cache price", () => {
    const groqLine = line({ currentModelId: "gpt-oss-20b", repeatedPrefixShare: 1 });

    const plain = estimateLineCost("gpt-oss-20b", groqLine);
    const cached = estimateLineCost("gpt-oss-20b", groqLine, { cache: true });

    expect(cached).toBe(plain);
  });
});

describe("batch", () => {
  it("applies the discount only to the share of requests that can wait", () => {
    // 1M input tokens on Ministral 3 8B at $0.15 per million.
    const batchLine = line({
      currentModelId: "ministral-3-8b",
      requestsPerMonth: 1,
      inputTokensPerRequest: 1_000_000,
      outputTokensPerRequest: 0,
      batchableShare: 0.4,
    });

    const plain = estimateLineCost("ministral-3-8b", batchLine);
    const batched = estimateLineCost("ministral-3-8b", batchLine, { batch: true });

    // Only 40% of the spend gets the 50% discount: 0.15 * (0.6 + 0.4 * 0.5).
    expect(plain).toBeCloseTo(0.15, 10);
    expect(batched).toBeCloseTo(0.12, 10);
  });

  it("counts nothing for a provider with no batch API", () => {
    const deepseekLine = line({
      currentModelId: "deepseek-flash",
      requestsPerMonth: 1,
      inputTokensPerRequest: 1_000_000,
      outputTokensPerRequest: 0,
      batchableShare: 1,
    });

    const plain = estimateLineCost("deepseek-flash", deepseekLine);
    const batched = estimateLineCost("deepseek-flash", deepseekLine, { batch: true });

    expect(batched).toBe(plain);
  });

  it("applies the full discount when every request can wait", () => {
    const allBatch = line({
      currentModelId: "ministral-3-8b",
      requestsPerMonth: 1,
      inputTokensPerRequest: 1_000_000,
      outputTokensPerRequest: 0,
      batchableShare: 1,
    });

    expect(estimateLineCost("ministral-3-8b", allBatch, { batch: true })).toBeCloseTo(
      0.075,
      10,
    );
  });
});

describe("no double counting", () => {
  const lines: WorkloadLine[] = [
    line({
      id: "a",
      label: "Frontier assistant",
      task: "chat",
      currentModelId: "gpt-6.3-astra",
      repeatedPrefixShare: 0.6,
      batchableShare: 0.5,
      quality: "frontier",
    }),
    line({
      id: "b",
      label: "Code review",
      task: "code",
      currentModelId: "claude-sonnet-5.5",
      repeatedPrefixShare: 0.3,
      batchableShare: 0.4,
      quality: "strong",
    }),
    line({
      id: "c",
      label: "Multi-step agent",
      task: "agentic",
      currentModelId: "deepseek-v4-pro",
      repeatedPrefixShare: 0.5,
      batchableShare: 0.2,
      quality: "cheapest",
    }),
  ];

  it("adds up to the total and never exceeds current spend", () => {
    const report = analyseWorkload(lines);

    for (const result of report.lines) {
      expect(sumLeverSavings(result.savings)).toBeCloseTo(result.totalSavings, 10);
      expect(result.totalSavings).toBeGreaterThanOrEqual(0);
      expect(result.totalSavings).toBeLessThanOrEqual(result.currentCost);
      expect(result.finalCost).toBeGreaterThanOrEqual(0);
    }

    expect(sumLeverSavings(report.totals.savings)).toBeCloseTo(
      report.totals.totalSavings,
      10,
    );
    expect(report.totals.currentCost - report.totals.finalCost).toBeCloseTo(
      report.totals.totalSavings,
      10,
    );
  });

  it("keeps every lever non-negative on a mixed workload", () => {
    const report = analyseWorkload(lines);

    for (const result of report.lines) {
      expect(result.savings.model).toBeGreaterThanOrEqual(0);
      expect(result.savings.caching).toBeGreaterThanOrEqual(0);
      expect(result.savings.batch).toBeGreaterThanOrEqual(0);
      expect(result.savings.meterline).toBeGreaterThanOrEqual(0);
    }
  });

  it("takes the Meterline discount off the spend that is left", () => {
    const report = analyseWorkload(lines, { meterlineDiscount: 0.2 });

    for (const result of report.lines) {
      const beforeDiscount = result.finalCost / 0.8;
      expect(result.savings.meterline).toBeCloseTo(beforeDiscount * 0.2, 10);
    }
  });
});

describe("honest verdicts", () => {
  it("calls small savings efficient", () => {
    expect(classifySavings(40, 5_000)).toBe("efficient");
    expect(classifySavings(120, 3_000)).toBe("efficient");
    expect(classifySavings(0, 0)).toBe("efficient");
  });

  it("separates the normal case from the big win", () => {
    expect(classifySavings(400, 3_000)).toBe("normal");
    expect(classifySavings(1_400, 6_000)).toBe("high");
  });
});

describe("price data", () => {
  it("covers six providers and the three lineup positions", () => {
    const lineups = new Set(ALL_MODELS.map((model) => model.lineup));

    expect(PRICING.map((provider) => provider.id).sort()).toEqual([
      "anthropic",
      "deepseek",
      "google",
      "groq",
      "mistral",
      "openai",
    ]);
    expect(lineups).toEqual(new Set(["flagship", "mid", "small"]));
  });

  it("gives every model a source URL and a checked date", () => {
    for (const model of ALL_MODELS) {
      expect(model.sourceUrl).toMatch(/^https:\/\//);
      expect(model.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(model.inputPerMTok).toBeGreaterThan(0);
      expect(model.outputPerMTok).toBeGreaterThan(0);
      expect(model.cacheReadPerMTok).toBeGreaterThan(0);
      expect(model.cacheWritePerMTok).toBeGreaterThanOrEqual(0);
    }
  });

  it("charges for cache writes and makes reads the cheaper half", () => {
    // A cache miss is never free. Providers without a separate write fee bill
    // it at the normal input rate, so a zero here would invent savings.
    for (const model of ALL_MODELS) {
      if (!model.caching) continue;
      expect(model.cacheWritePerMTok).toBeGreaterThan(0);
      expect(model.cacheReadPerMTok).toBeLessThan(model.cacheWritePerMTok);
      expect(model.cacheReadPerMTok).toBeLessThan(model.inputPerMTok);
    }
  });

  it("finds models by id and rejects unknown ids", () => {
    expect(findModel("gpt-6.3-astra")?.displayName).toBe("GPT-6.3 Astra");
    expect(findModel("does-not-exist")).toBeUndefined();
  });
});

describe("model lever split", () => {
  it("puts a routed line's saving in routing and a downgraded line's in downgrade", () => {
    const report = analyseWorkload([
      line({ id: "strong", currentModelId: "gpt-6.3-astra", quality: "strong" }),
      line({
        id: "frontier",
        currentModelId: "gpt-6.3-astra",
        quality: "frontier",
      }),
    ]);

    const routed = report.lines.find((result) => result.easyModelId !== null);
    const downgraded = report.lines.find((result) => result.easyModelId === null);
    const split = splitModelSavings(report.lines);

    expect(routed).toBeDefined();
    expect(downgraded).toBeDefined();
    if (!routed || !downgraded) return;

    expect(split.routing).toBeCloseTo(routed.savings.model, 10);
    expect(split.downgrade).toBeCloseTo(downgraded.savings.model, 10);
    expect(split.downgrade + split.routing).toBeCloseTo(
      report.totals.savings.model,
      10,
    );
  });

  it("reports no routing at all when nothing is routed", () => {
    const report = analyseWorkload([line({ quality: "strong" })]);
    const split = splitModelSavings(report.lines);

    expect(split.routing).toBe(0);
    expect(split.downgrade).toBeCloseTo(report.totals.savings.model, 10);
  });
});

describe("plan selection", () => {
  it("never recommends a plan dearer than the first row of its own list", () => {
    for (const task of ["chat", "code", "agentic"] as const) {
      for (const quality of ["frontier", "strong", "cheapest"] as const) {
        for (const share of [0, 0.5, 1]) {
          const configured = line({
            task,
            quality,
            repeatedPrefixShare: share,
            batchableShare: share,
            currentModelId: "gpt-6.3-astra",
          });
          const result = analyseLine(configured);
          const options = rankModelOptions(configured);

          if (result.easyModelId === null && options.length > 0) {
            expect(result.finalCost).toBeLessThanOrEqual(
              options[0].monthlyCost + 1e-6,
            );
            expect(result.chosenModelId).toBe(options[0].modelId);
          }
          expect(result.finalCost).toBeLessThanOrEqual(result.currentCost + 1e-9);
        }
      }
    }
  });

  it("keeps the current model when two models tie on price", () => {
    // Luna and Haiku 5.5 cost the same on this token mix, and the old
    // alphabetical tie-break moved a Luna user to Haiku for no saving.
    const tieLine = line({
      quality: "cheapest",
      inputTokensPerRequest: 1_000,
      outputTokensPerRequest: 0,
    });

    const onLuna = analyseLine({ ...tieLine, currentModelId: "gpt-6-luna" });
    const onHaiku = analyseLine({
      ...tieLine,
      currentModelId: "claude-haiku-5.5",
    });

    expect(onLuna.chosenModelId).toBe("gpt-6-luna");
    expect(onHaiku.chosenModelId).toBe("claude-haiku-5.5");
    expect(onLuna.savings.model).toBe(0);
    expect(onHaiku.savings.model).toBe(0);
  });

  it("does not stack caching and batch where the provider is silent", () => {
    for (const task of ["chat", "rag", "code"] as const) {
      for (const share of [0.3, 0.6, 1]) {
        const result = analyseLine(
          line({
            task,
            repeatedPrefixShare: share,
            batchableShare: share,
            currentModelId: "claude-sonnet-5.5",
          }),
        );
        const model = getModel(result.chosenModelId);

        if (!model.batchStacksWithCaching) {
          expect(
            result.savings.caching > 0 && result.savings.batch > 0,
          ).toBe(false);
        }
      }
    }
  });

  it("does stack them for Anthropic, which documents it", () => {
    const stacked = line({
      quality: "strong",
      currentModelId: "claude-sonnet-5.5",
      requestsPerMonth: 1,
      inputTokensPerRequest: 1_000_000,
      outputTokensPerRequest: 0,
      repeatedPrefixShare: 1,
      batchableShare: 1,
    });

    const result = analyseLine(stacked);

    expect(result.chosenModelId).toBe("claude-sonnet-5.5");
    expect(result.savings.caching).toBeGreaterThan(0);
    expect(result.savings.batch).toBeGreaterThan(0);
  });

  it("warns when the current model is below the stated quality bar", () => {
    const result = analyseLine(
      line({ currentModelId: "ministral-3-8b", quality: "frontier" }),
    );

    // The fallback keeps the cheaper model rather than recommending a bill
    // that jumps 60x, but it must say the requirement is not met.
    expect(result.chosenModelId).toBe("ministral-3-8b");
    expect(result.savings.model).toBe(0);
    expect(result.notes.join(" ")).toContain(
      "does not clear the frontier quality bar you set",
    );
  });

  it("shows a negative model bar when cache prices make a dearer model win", () => {
    const result = analyseLine(
      line({
        currentModelId: "ministral-3-8b",
        quality: "cheapest",
        requestsPerMonth: 40_000,
        inputTokensPerRequest: 2_500,
        outputTokensPerRequest: 400,
        repeatedPrefixShare: 0.3,
      }),
    );

    expect(result.chosenModelId).toBe("claude-haiku-5.5");
    expect(result.savings.model).toBeLessThan(0);
    expect(result.notes.join(" ")).toContain("costs more per token at list price");
    expect(sumLeverSavings(result.savings)).toBeCloseTo(result.totalSavings, 10);
  });
});

describe("top model options", () => {
  it("returns three options in ascending monthly cost", () => {
    const options = rankModelOptions(
      line({ quality: "cheapest", repeatedPrefixShare: 0.3, batchableShare: 0.4 }),
    );

    expect(options).toHaveLength(3);
    const costs = options.map((option) => option.monthlyCost);
    expect(costs).toEqual([...costs].sort((a, b) => a - b));
  });

  it("only offers models that clear a frontier requirement", () => {
    const frontier = line({ quality: "frontier" });
    const options = rankModelOptions(frontier);

    expect(options.length).toBeGreaterThan(0);
    for (const option of options) {
      const model = getModel(option.modelId);
      expect(option.tier).toBe(tierFor(model, frontier.task));
      expect(option.tier).toBe(1);
    }
  });

  it("quotes every option at its best allowed lever combination", () => {
    const configured = line({
      quality: "cheapest",
      repeatedPrefixShare: 0.5,
      batchableShare: 0.5,
    });

    for (const option of rankModelOptions(configured)) {
      const model = getModel(option.modelId);
      const combos = [
        {},
        { cache: true },
        { batch: true },
        ...(model.batchStacksWithCaching ? [{ cache: true, batch: true }] : []),
      ];
      const best = Math.min(
        ...combos.map((combo) => estimateLineCost(option.modelId, configured, combo)),
      );
      expect(option.monthlyCost).toBeCloseTo(
        best * (1 - ENGINE_DEFAULTS.meterlineDiscount),
        10,
      );
    }
  });

  it("gives the same order on a second run", () => {
    const configured = line({ quality: "cheapest" });

    expect(rankModelOptions(configured)).toEqual(rankModelOptions(configured));
  });
});
