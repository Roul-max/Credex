import { MODELS, MODEL_BY_ID, PRICING_DATA_VERSION } from '../data/models.js';
import { TIER_BY_MODEL_ID, QUALITY_TO_MIN_RANK } from '../data/tiers.js';
import type {
  WorkloadLine,
  WorkloadInput,
  LineResult,
  ReportResult,
  LeverBreakdown,
  ModelOption,
  ModelSpec,
  TaskType,
} from '../data/types.js';

// Assumed routing split: 30% of requests go to the cheapest qualifying model,
// 70% stay on the recommended model. Rationale: conservative estimate based on
// typical support-bot workloads where ~30% of queries are simple FAQs.
const ROUTING_EASY_FRACTION = 0.3;
const COMMITTED_DISCOUNT = 0.2; // Meterline flat 20% off list price

function tokenCostUsd(tokens: number, pricePerMillion: number): number {
  return (tokens / 1_000_000) * pricePerMillion;
}

function baseLineCostUsd(model: ModelSpec, line: WorkloadLine): number {
  const inputCost = tokenCostUsd(line.avgInputTokens * line.requestsPerMonth, model.pricing.inputPer1M);
  const outputCost = tokenCostUsd(line.avgOutputTokens * line.requestsPerMonth, model.pricing.outputPer1M);
  return inputCost + outputCost;
}

/**
 * Find the cheapest model that meets the quality requirement for this task.
 * Excludes the current model so we always show a recommendation.
 */
function findCheapestQualifyingModel(
  taskType: TaskType,
  quality: string,
  currentModelId: string,
  line: WorkloadLine
): ModelSpec | null {
  const minRank = QUALITY_TO_MIN_RANK[quality as keyof typeof QUALITY_TO_MIN_RANK] ?? 1;

  let best: ModelSpec | null = null;
  let bestCost = Infinity;

  for (const model of MODELS) {
    if (model.id === currentModelId) continue;
    const tier = TIER_BY_MODEL_ID.get(model.id);
    if (!tier) continue;
    if (tier.taskRanks[taskType] < minRank) continue;

    const cost = baseLineCostUsd(model, line);
    if (cost < bestCost) {
      bestCost = cost;
      best = model;
    }
  }
  return best;
}

/**
 * Calculate caching savings on a given model.
 * Only applies if caching is supported+verified and prefix fraction > 0.
 * Savings = (cachedTokens * basePricePerToken) - (cachedTokens * readPricePerToken)
 * We do NOT apply caching savings on a model we've already recommended replacing.
 */
function cachingSavings(model: ModelSpec, line: WorkloadLine, monthlyInputTokens: number): number {
  const c = model.pricing.caching;
  if (!c.supported || !c.verified) return 0;
  if (line.cachedPrefixFraction <= 0) return 0;

  const cachedTokens = monthlyInputTokens * line.cachedPrefixFraction;
  const uncachedTokens = monthlyInputTokens * (1 - line.cachedPrefixFraction);

  // Cost without caching
  const withoutCache = tokenCostUsd(monthlyInputTokens, model.pricing.inputPer1M);
  // Cost with caching: uncached at full price + write surcharge on cached + read on cached
  const withCache =
    tokenCostUsd(uncachedTokens, model.pricing.inputPer1M) +
    tokenCostUsd(cachedTokens, model.pricing.inputPer1M * c.writeMultiplier) +
    tokenCostUsd(cachedTokens, model.pricing.inputPer1M * c.readMultiplier);

  return Math.max(0, withoutCache - withCache);
}

/**
 * Calculate batch savings on a given model.
 * Applied only to the batchable fraction of requests.
 * Batch discounts apply to both input and output tokens.
 */
function batchSavings(model: ModelSpec, line: WorkloadLine, currentMonthlyCost: number): number {
  if (!model.pricing.batch.supported) return 0;
  if (line.batchableFraction <= 0) return 0;

  // Savings = batchable fraction of current cost * discount rate
  return currentMonthlyCost * line.batchableFraction * model.pricing.batch.discountRate;
}

/**
 * Calculate routing savings: ROUTING_EASY_FRACTION of requests go to the
 * cheapest model that meets cheapest_that_works for this task.
 * Applied on top of the already-downgraded model cost.
 */
function routingSavings(
  recommendedModel: ModelSpec,
  line: WorkloadLine,
  costAfterBatch: number
): number {
  const cheapestModel = findCheapestQualifyingModel(line.taskType, 'cheapest_that_works', recommendedModel.id, line);
  if (!cheapestModel) return 0;
  if (cheapestModel.id === recommendedModel.id) return 0;

  const cheapestCost = baseLineCostUsd(cheapestModel, line);
  const recommendedCost = baseLineCostUsd(recommendedModel, line);
  if (cheapestCost >= recommendedCost) return 0;

  // Savings = fraction * (recommended cost per request - cheapest cost per request)
  // We scale proportionally from costAfterBatch to avoid double-counting
  const ratio = recommendedCost > 0 ? cheapestCost / recommendedCost : 1;
  return costAfterBatch * ROUTING_EASY_FRACTION * (1 - ratio);
}

function getTopOptions(line: WorkloadLine, taskType: TaskType, quality: string): ModelOption[] {
  const minRank = QUALITY_TO_MIN_RANK[quality as keyof typeof QUALITY_TO_MIN_RANK] ?? 1;

  const options: ModelOption[] = MODELS
    .filter((m) => {
      const tier = TIER_BY_MODEL_ID.get(m.id);
      return tier && tier.taskRanks[taskType] >= minRank;
    })
    .map((m) => {
      const tier = TIER_BY_MODEL_ID.get(m.id)!;
      const rank = tier.taskRanks[taskType];
      const cost = baseLineCostUsd(m, line);
      const tradeoff =
        rank === 3 ? 'Frontier quality' :
        rank === 2 ? 'Good-enough quality, lower cost' :
        'Economy tier, lowest cost';
      return { modelId: m.id, displayName: m.displayName, monthlyUsd: cost, qualityRank: rank, tradeoff };
    })
    .sort((a, b) => a.monthlyUsd - b.monthlyUsd)
    .slice(0, 3);

  return options;
}

export function computeLineResult(line: WorkloadLine): LineResult {
  const currentModel = MODEL_BY_ID.get(line.modelId);
  if (!currentModel) throw new Error(`Unknown model: ${line.modelId}`);

  const monthlyInputTokens = line.avgInputTokens * line.requestsPerMonth;

  // Step 1: Base cost on current model
  const baseMonthlyUsd = baseLineCostUsd(currentModel, line);

  // Step 2: Downgrade — find cheapest qualifying model
  const recommended = findCheapestQualifyingModel(line.taskType, line.qualityRequirement, line.modelId, line);
  const targetModel = recommended ?? currentModel;
  const afterDowngradeUsd = baseLineCostUsd(targetModel, line);
  const savingsDowngrade = Math.max(0, baseMonthlyUsd - afterDowngradeUsd);

  // Step 3: Caching — applied on the recommended model's input tokens
  // (not on current model, since we've already replaced it)
  const cachingSav = cachingSavings(targetModel, line, monthlyInputTokens);
  const afterCachingUsd = Math.max(0, afterDowngradeUsd - cachingSav);
  const savingsCaching = afterDowngradeUsd - afterCachingUsd;

  // Step 4: Batch — applied on cost after caching
  const batchSav = batchSavings(targetModel, line, afterCachingUsd);
  const afterBatchUsd = Math.max(0, afterCachingUsd - batchSav);
  const savingsBatch = afterCachingUsd - afterBatchUsd;

  // Step 5: Routing — applied on cost after batch
  const routingSav = routingSavings(targetModel, line, afterBatchUsd);
  const afterRoutingUsd = Math.max(0, afterBatchUsd - routingSav);
  const savingsRouting = afterBatchUsd - afterRoutingUsd;

  // Step 6: Committed capacity — Meterline 20% off on top of optimized cost
  const committedSav = afterRoutingUsd * COMMITTED_DISCOUNT;
  const afterCommittedUsd = Math.max(0, afterRoutingUsd - committedSav);
  const savingsCommitted = afterRoutingUsd - afterCommittedUsd;

  const totalSavings = baseMonthlyUsd - afterCommittedUsd;

  const levers: LeverBreakdown = {
    baseMonthlyUsd,
    afterDowngradeUsd,
    afterCachingUsd,
    afterBatchUsd,
    afterRoutingUsd,
    afterCommittedUsd,
    savingsDowngrade,
    savingsCaching,
    savingsBatch,
    savingsRouting,
    savingsCommitted,
    totalSavings,
    optimizedMonthlyUsd: afterCommittedUsd,
  };

  const tier = TIER_BY_MODEL_ID.get(targetModel.id);
  const rank = tier?.taskRanks[line.taskType] ?? 1;
  const reasonMap: Record<number, string> = {
    3: `${targetModel.displayName} is frontier-grade for ${line.taskType.replace(/_/g, ' ')} at ${((1 - afterDowngradeUsd / baseMonthlyUsd) * 100).toFixed(0)}% lower cost.`,
    2: `${targetModel.displayName} meets good-enough quality for ${line.taskType.replace(/_/g, ' ')} at significantly lower cost.`,
    1: `${targetModel.displayName} is the cheapest qualifying model for ${line.taskType.replace(/_/g, ' ')}.`,
  };

  return {
    lineId: line.id,
    label: line.label,
    currentModelId: currentModel.id,
    currentModelName: currentModel.displayName,
    recommendedModelId: targetModel.id,
    recommendedModelName: targetModel.displayName,
    recommendationReason: targetModel.id === currentModel.id
      ? 'Already on the most cost-efficient model for this task and quality level.'
      : (reasonMap[rank] ?? ''),
    levers,
    topOptions: getTopOptions(line, line.taskType, line.qualityRequirement),
  };
}

export function computeReport(input: WorkloadInput, reportId: string): ReportResult {
  const lines = input.lines.map(computeLineResult);

  const totalCurrentMonthlyUsd = lines.reduce((s, l) => s + l.levers.baseMonthlyUsd, 0);
  const totalOptimizedMonthlyUsd = lines.reduce((s, l) => s + l.levers.optimizedMonthlyUsd, 0);
  const totalAnnualSavingsUsd = (totalCurrentMonthlyUsd - totalOptimizedMonthlyUsd) * 12;

  return {
    reportId,
    pricingVersion: PRICING_DATA_VERSION,
    totalCurrentMonthlyUsd,
    totalOptimizedMonthlyUsd,
    totalAnnualSavingsUsd,
    lines,
    createdAt: new Date().toISOString(),
  };
}
