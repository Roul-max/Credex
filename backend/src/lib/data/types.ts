export type ProviderId = 'openai' | 'anthropic' | 'google' | 'mistral' | 'deepseek' | 'together';
export type ModelTierClass = 'flagship' | 'mid' | 'smallest';

export type TaskType =
  | 'chat'
  | 'classification_extraction'
  | 'summarisation'
  | 'code_generation'
  | 'rag_qa'
  | 'agentic_multistep';

export type QualityRequirement = 'must_stay_frontier' | 'good_enough' | 'cheapest_that_works';
export type CapabilityRank = 1 | 2 | 3;

export interface PromptCachingSpec {
  supported: boolean;
  verified: boolean;
  writeMultiplier: number;
  readMultiplier: number;
  minTokens: number;
  ttlNote: string;
  storagePer1MPerHourUsd?: number;
}

export interface BatchPricingSpec {
  supported: boolean;
  discountRate: number;
  note: string;
}

export interface ModelSpec {
  id: string;
  apiModelId: string;
  provider: ProviderId;
  providerName: string;
  displayName: string;
  tierClass: ModelTierClass;
  contextWindow: number;
  pricing: {
    inputPer1M: number;
    outputPer1M: number;
    caching: PromptCachingSpec;
    batch: BatchPricingSpec;
    pricingNote?: string;
  };
  source: string;
  checkedAt: string;
}

export interface ModelTaskTierEntry {
  modelId: string;
  taskRanks: Record<TaskType, CapabilityRank>;
  rationale: string;
  source: string;
  checkedAt: string;
}

export interface WorkloadLine {
  id: string;
  label: string;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  cachedPrefixFraction: number;
  batchableFraction: number;
  inferred?: boolean;
}

export interface WorkloadInput {
  lines: WorkloadLine[];
}

// Cost engine output types
export interface LeverBreakdown {
  baseMonthlyUsd: number;
  afterDowngradeUsd: number;
  afterCachingUsd: number;
  afterBatchUsd: number;
  afterRoutingUsd: number;
  afterCommittedUsd: number;
  savingsDowngrade: number;
  savingsCaching: number;
  savingsBatch: number;
  savingsRouting: number;
  savingsCommitted: number;
  totalSavings: number;
  optimizedMonthlyUsd: number;
}

export interface ModelOption {
  modelId: string;
  displayName: string;
  monthlyUsd: number;
  qualityRank: CapabilityRank;
  tradeoff: string;
}

export interface LineResult {
  lineId: string;
  label: string;
  currentModelId: string;
  currentModelName: string;
  recommendedModelId: string;
  recommendedModelName: string;
  recommendationReason: string;
  levers: LeverBreakdown;
  topOptions: ModelOption[];
}

export interface ReportResult {
  reportId: string;
  pricingVersion: string;
  totalCurrentMonthlyUsd: number;
  totalOptimizedMonthlyUsd: number;
  totalAnnualSavingsUsd: number;
  lines: LineResult[];
  createdAt: string;
}
