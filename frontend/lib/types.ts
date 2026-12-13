export type ProviderId = 'openai' | 'anthropic' | 'google' | 'mistral' | 'deepseek' | 'together';
export type TaskType = 'chat' | 'classification_extraction' | 'summarisation' | 'code_generation' | 'rag_qa' | 'agentic_multistep';
export type QualityRequirement = 'must_stay_frontier' | 'good_enough' | 'cheapest_that_works';
export type CapabilityRank = 1 | 2 | 3;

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

export const MODELS_CATALOG: { id: string; displayName: string; provider: string }[] = [
  { id: 'openai/gpt-4o', displayName: 'GPT-4o', provider: 'OpenAI' },
  { id: 'openai/gpt-4o-mini', displayName: 'GPT-4o mini', provider: 'OpenAI' },
  { id: 'openai/gpt-3.5-turbo', displayName: 'GPT-3.5 Turbo', provider: 'OpenAI' },
  { id: 'anthropic/claude-3-5-sonnet', displayName: 'Claude 3.5 Sonnet', provider: 'Anthropic' },
  { id: 'anthropic/claude-3-5-haiku', displayName: 'Claude 3.5 Haiku', provider: 'Anthropic' },
  { id: 'anthropic/claude-3-haiku', displayName: 'Claude 3 Haiku', provider: 'Anthropic' },
  { id: 'google/gemini-1-5-pro', displayName: 'Gemini 1.5 Pro', provider: 'Google' },
  { id: 'google/gemini-1-5-flash', displayName: 'Gemini 1.5 Flash', provider: 'Google' },
  { id: 'google/gemini-1-5-flash-8b', displayName: 'Gemini 1.5 Flash-8B', provider: 'Google' },
  { id: 'mistral/mistral-large-2', displayName: 'Mistral Large 2', provider: 'Mistral' },
  { id: 'mistral/mistral-small-3', displayName: 'Mistral Small 3', provider: 'Mistral' },
  { id: 'mistral/ministral-8b', displayName: 'Ministral 8B', provider: 'Mistral' },
  { id: 'deepseek/deepseek-chat', displayName: 'DeepSeek V3', provider: 'DeepSeek' },
  { id: 'deepseek/deepseek-reasoner', displayName: 'DeepSeek R1', provider: 'DeepSeek' },
  { id: 'deepseek/deepseek-chat-v2-5', displayName: 'DeepSeek V2.5', provider: 'DeepSeek' },
  { id: 'together/llama-3-70b', displayName: 'Llama 3 70B', provider: 'Together AI' },
  { id: 'together/llama-3-8b', displayName: 'Llama 3 8B', provider: 'Together AI' },
  { id: 'together/llama-3-2-3b', displayName: 'Llama 3.2 3B', provider: 'Together AI' },
];

export const TASK_LABELS: Record<TaskType, string> = {
  chat: 'Chat / Conversation',
  classification_extraction: 'Classification / Extraction',
  summarisation: 'Summarisation',
  code_generation: 'Code Generation',
  rag_qa: 'RAG / Q&A',
  agentic_multistep: 'Agentic / Multi-step',
};

export const QUALITY_LABELS: Record<QualityRequirement, string> = {
  must_stay_frontier: 'Must stay frontier',
  good_enough: 'Good enough is fine',
  cheapest_that_works: 'Cheapest that works',
};
