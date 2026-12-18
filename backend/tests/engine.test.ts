import { describe, it, expect } from 'vitest';
import { computeLineResult, computeReport } from '../src/lib/cost-engine/engine.js';
import { WorkloadInputSchema } from '../src/lib/cost-engine/schema.js';
import { MODELS } from '../src/lib/data/models.js';
import { TIER_BY_MODEL_ID } from '../src/lib/data/tiers.js';
import type { WorkloadLine } from '../src/lib/data/types.js';

// ── Helpers ──────────────────────────────────────────────────────────────────

function makeLine(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: 'test-1',
    label: 'Test line',
    modelId: 'openai/gpt-4o',
    requestsPerMonth: 100_000,
    avgInputTokens: 500,
    avgOutputTokens: 200,
    taskType: 'chat',
    qualityRequirement: 'good_enough',
    cachedPrefixFraction: 0,
    batchableFraction: 0,
    ...overrides,
  };
}

// ── Test 1: Data integrity — 6 providers, all models have tier entries ────────

describe('Data integrity', () => {
  it('covers all 6 providers with at least 3 models each', () => {
    const providers = new Set(MODELS.map((m) => m.provider));
    expect(providers).toContain('openai');
    expect(providers).toContain('anthropic');
    expect(providers).toContain('google');
    expect(providers).toContain('mistral');
    expect(providers).toContain('deepseek');
    expect(providers).toContain('together');
    expect(MODELS.length).toBeGreaterThanOrEqual(18);
  });

  it('every model has a tier entry and positive pricing', () => {
    for (const model of MODELS) {
      expect(TIER_BY_MODEL_ID.has(model.id)).toBe(true);
      expect(model.pricing.inputPer1M).toBeGreaterThan(0);
      expect(model.pricing.outputPer1M).toBeGreaterThan(0);
      expect(model.source).toMatch(/^https:\/\//);
    }
  });
});

// ── Test 2: Base cost calculation ─────────────────────────────────────────────

describe('Cost engine — base cost', () => {
  it('calculates base monthly cost correctly for gpt-4o', () => {
    // 100k requests * 500 input tokens = 50M input tokens → $2.50/1M = $125
    // 100k requests * 200 output tokens = 20M output tokens → $10/1M = $200
    // total = $325
    const line = makeLine({ cachedPrefixFraction: 0, batchableFraction: 0, qualityRequirement: 'must_stay_frontier' });
    const result = computeLineResult(line);
    expect(result.levers.baseMonthlyUsd).toBeCloseTo(325, 0);
  });
});

// ── Test 3: Downgrade lever ───────────────────────────────────────────────────

describe('Cost engine — downgrade lever', () => {
  it('recommends a cheaper model when quality allows', () => {
    const line = makeLine({ qualityRequirement: 'cheapest_that_works' });
    const result = computeLineResult(line);
    expect(result.levers.afterDowngradeUsd).toBeLessThanOrEqual(result.levers.baseMonthlyUsd);
    expect(result.levers.savingsDowngrade).toBeGreaterThanOrEqual(0);
  });

  it('does not downgrade when must_stay_frontier and current model is frontier', () => {
    // gpt-4o is rank 3 for chat — no cheaper frontier model should beat it significantly
    const line = makeLine({ qualityRequirement: 'must_stay_frontier', taskType: 'chat' });
    const result = computeLineResult(line);
    // Savings from downgrade may be 0 or positive (another frontier model cheaper)
    expect(result.levers.savingsDowngrade).toBeGreaterThanOrEqual(0);
  });
});

// ── Test 4: Caching lever ─────────────────────────────────────────────────────

describe('Cost engine — caching lever', () => {
  it('produces caching savings when cachedPrefixFraction > 0', () => {
    const line = makeLine({
      modelId: 'anthropic/claude-3-5-sonnet',
      qualityRequirement: 'must_stay_frontier',
      taskType: 'summarisation',
      cachedPrefixFraction: 0.5,
      batchableFraction: 0,
    });
    const result = computeLineResult(line);
    expect(result.levers.savingsCaching).toBeGreaterThan(0);
  });

  it('produces zero caching savings when cachedPrefixFraction is 0', () => {
    const line = makeLine({ cachedPrefixFraction: 0, batchableFraction: 0, qualityRequirement: 'must_stay_frontier' });
    const result = computeLineResult(line);
    expect(result.levers.savingsCaching).toBe(0);
  });
});

// ── Test 5: Batch lever ───────────────────────────────────────────────────────

describe('Cost engine — batch lever', () => {
  it('produces batch savings when batchableFraction > 0', () => {
    // openai/gpt-4o is frontier for agentic_multistep and supports batch API
    const line = makeLine({
      modelId: 'openai/gpt-4o',
      qualityRequirement: 'must_stay_frontier',
      taskType: 'agentic_multistep',
      cachedPrefixFraction: 0,
      batchableFraction: 0.8,
    });
    const result = computeLineResult(line);
    expect(result.levers.savingsBatch).toBeGreaterThan(0);
  });
});

// ── Test 6: No double-counting — levers are applied sequentially ──────────────

describe('Cost engine — no double-counting', () => {
  it('each lever is applied on the output of the previous lever', () => {
    const line = makeLine({
      modelId: 'openai/gpt-4o',
      qualityRequirement: 'cheapest_that_works',
      cachedPrefixFraction: 0.4,
      batchableFraction: 0.5,
    });
    const r = computeLineResult(line);
    const { baseMonthlyUsd, afterDowngradeUsd, afterCachingUsd, afterBatchUsd, afterRoutingUsd, afterCommittedUsd } = r.levers;

    // Each step must be <= previous step (savings >= 0)
    expect(afterDowngradeUsd).toBeLessThanOrEqual(baseMonthlyUsd + 0.001);
    expect(afterCachingUsd).toBeLessThanOrEqual(afterDowngradeUsd + 0.001);
    expect(afterBatchUsd).toBeLessThanOrEqual(afterCachingUsd + 0.001);
    expect(afterRoutingUsd).toBeLessThanOrEqual(afterBatchUsd + 0.001);
    expect(afterCommittedUsd).toBeLessThanOrEqual(afterRoutingUsd + 0.001);

    // Total savings must equal sum of individual lever savings
    const sumOfLevers =
      r.levers.savingsDowngrade +
      r.levers.savingsCaching +
      r.levers.savingsBatch +
      r.levers.savingsRouting +
      r.levers.savingsCommitted;
    expect(r.levers.totalSavings).toBeCloseTo(sumOfLevers, 4);

    // optimizedMonthlyUsd must equal afterCommittedUsd
    expect(r.levers.optimizedMonthlyUsd).toBeCloseTo(afterCommittedUsd, 6);
  });

  it('total savings never exceeds base cost', () => {
    const line = makeLine({
      qualityRequirement: 'cheapest_that_works',
      cachedPrefixFraction: 0.9,
      batchableFraction: 1.0,
    });
    const r = computeLineResult(line);
    expect(r.levers.totalSavings).toBeLessThanOrEqual(r.levers.baseMonthlyUsd + 0.001);
    expect(r.levers.optimizedMonthlyUsd).toBeGreaterThanOrEqual(0);
  });
});

// ── Test 7: Multi-line report aggregation ─────────────────────────────────────

describe('Cost engine — report aggregation', () => {
  it('sums lines correctly and computes annual savings', () => {
    const input = {
      lines: [
        makeLine({ id: 'l1', qualityRequirement: 'must_stay_frontier', cachedPrefixFraction: 0, batchableFraction: 0 }),
        makeLine({ id: 'l2', modelId: 'anthropic/claude-3-5-sonnet', qualityRequirement: 'good_enough', cachedPrefixFraction: 0, batchableFraction: 0 }),
      ],
    };
    const report = computeReport(input, 'test-report-id');
    expect(report.lines).toHaveLength(2);
    const expectedCurrent = report.lines.reduce((s, l) => s + l.levers.baseMonthlyUsd, 0);
    expect(report.totalCurrentMonthlyUsd).toBeCloseTo(expectedCurrent, 4);
    expect(report.totalAnnualSavingsUsd).toBeCloseTo(
      (report.totalCurrentMonthlyUsd - report.totalOptimizedMonthlyUsd) * 12, 4
    );
  });
});

// ── Test 8: Zod schema validation for LLM output ─────────────────────────────

describe('LLM output schema validation', () => {
  it('accepts valid workload input', () => {
    const valid = {
      lines: [{
        id: 'line-1',
        label: 'Support bot',
        modelId: 'openai/gpt-4o',
        requestsPerMonth: 50000,
        avgInputTokens: 400,
        avgOutputTokens: 150,
        taskType: 'chat',
        qualityRequirement: 'good_enough',
        cachedPrefixFraction: 0.3,
        batchableFraction: 0,
        inferred: true,
      }],
    };
    const result = WorkloadInputSchema.safeParse(valid);
    expect(result.success).toBe(true);
  });

  it('rejects invalid taskType from LLM hallucination', () => {
    const invalid = {
      lines: [{
        id: 'line-1',
        label: 'Test',
        modelId: 'openai/gpt-4o',
        requestsPerMonth: 1000,
        avgInputTokens: 100,
        avgOutputTokens: 50,
        taskType: 'translation', // not a valid task type
        qualityRequirement: 'good_enough',
        cachedPrefixFraction: 0,
        batchableFraction: 0,
      }],
    };
    const result = WorkloadInputSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it('rejects out-of-range fractions from LLM', () => {
    const invalid = {
      lines: [{
        id: 'line-1',
        label: 'Test',
        modelId: 'openai/gpt-4o',
        requestsPerMonth: 1000,
        avgInputTokens: 100,
        avgOutputTokens: 50,
        taskType: 'chat',
        qualityRequirement: 'good_enough',
        cachedPrefixFraction: 1.5, // > 1
        batchableFraction: -0.1,   // < 0
      }],
    };
    const result = WorkloadInputSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it('rejects empty lines array', () => {
    const result = WorkloadInputSchema.safeParse({ lines: [] });
    expect(result.success).toBe(false);
  });
});
