import type { CapabilityRank, ModelTaskTierEntry, QualityRequirement, TaskType } from './types.js';
import { PRICING_CHECKED_AT } from './models.js';

export const QUALITY_TO_MIN_RANK: Record<QualityRequirement, CapabilityRank> = {
  must_stay_frontier: 3,
  good_enough: 2,
  cheapest_that_works: 1,
};

export const MODEL_TIERS: readonly ModelTaskTierEntry[] = [
  {
    modelId: 'openai/gpt-4o',
    taskRanks: { chat: 3, classification_extraction: 3, summarisation: 3, code_generation: 3, rag_qa: 3, agentic_multistep: 3 },
    rationale: 'Top-tier on LMSYS Chatbot Arena and Artificial Analysis Intelligence Index.',
    source: 'https://artificialanalysis.ai/',
    checkedAt: PRICING_CHECKED_AT,
  },
  {
    modelId: 'openai/gpt-4o-mini',
    taskRanks: { chat: 2, classification_extraction: 3, summarisation: 2, code_generation: 2, rag_qa: 2, agentic_multistep: 2 },
    rationale: 'Strong mid-tier; frontier-adequate for classification/extraction.',
    source: 'https://platform.openai.com/docs/pricing',
    checkedAt: PRICING_CHECKED_AT,
  },
  {
    modelId: 'openai/gpt-3.5-turbo',
    taskRanks: { chat: 1, classification_extraction: 2, summarisation: 1, code_generation: 1, rag_qa: 1, agentic_multistep: 1 },
    rationale: 'Economy tier; suitable for simple classification and cheapest-that-works routing.',
    source: 'https://platform.openai.com/docs/pricing',
    checkedAt: PRICING_CHECKED_AT,
  },
  {
    modelId: 'anthropic/claude-3-5-sonnet',
    taskRanks: { chat: 3, classification_extraction: 3, summarisation: 3, code_generation: 3, rag_qa: 3, agentic_multistep: 3 },
    rationale: 'Top-tier on SWE-bench and LMArena coding/agentic categories.',
    source: 'https://arena.ai/',
    checkedAt: PRICING_CHECKED_AT,
  },
  {
    modelId: 'anthropic/claude-3-5-haiku',
    taskRanks: { chat: 2, classification_extraction: 3, summarisation: 2, code_generation: 2, rag_qa: 2, agentic_multistep: 2 },
    rationale: 'Fast mid-tier; frontier-adequate for structured classification/extraction.',
    source: 'https://www.anthropic.com/pricing',
    checkedAt: PRICING_CHECKED_AT,
  },
  {
    modelId: 'anthropic/claude-3-haiku',
    taskRanks: { chat: 1, classification_extraction: 2, summarisation: 1, code_generation: 1, rag_qa: 1, agentic_multistep: 1 },
    rationale: 'Economy Haiku; good for simple extraction and cheapest-that-works routing.',
    source: 'https://www.anthropic.com/pricing',
    checkedAt: PRICING_CHECKED_AT,
  },
  {
    modelId: 'google/gemini-1-5-pro',
    taskRanks: { chat: 3, classification_extraction: 3, summarisation: 3, code_generation: 3, rag_qa: 3, agentic_multistep: 3 },
    rationale: 'Top-3 on Artificial Analysis Intelligence Index with 2M context stability.',
    source: 'https://artificialanalysis.ai/',
    checkedAt: PRICING_CHECKED_AT,
  },
  {
    modelId: 'google/gemini-1-5-flash',
    taskRanks: { chat: 2, classification_extraction: 3, summarisation: 3, code_generation: 2, rag_qa: 3, agentic_multistep: 2 },
    rationale: 'High-throughput Flash; frontier-grade for long-context RAG and summarisation.',
    source: 'https://ai.google.dev/gemini-api/docs/pricing',
    checkedAt: PRICING_CHECKED_AT,
  },
  {
    modelId: 'google/gemini-1-5-flash-8b',
    taskRanks: { chat: 1, classification_extraction: 2, summarisation: 2, code_generation: 1, rag_qa: 2, agentic_multistep: 1 },
    rationale: 'Economy Flash-8B; suited for simple classification and low-complexity RAG.',
    source: 'https://ai.google.dev/gemini-api/docs/pricing',
    checkedAt: PRICING_CHECKED_AT,
  },
  {
    modelId: 'mistral/mistral-large-2',
    taskRanks: { chat: 2, classification_extraction: 3, summarisation: 3, code_generation: 2, rag_qa: 3, agentic_multistep: 2 },
    rationale: 'Strong multilingual flagship; frontier-adequate for RAG, extraction, summarisation.',
    source: 'https://docs.mistral.ai/',
    checkedAt: PRICING_CHECKED_AT,
  },
  {
    modelId: 'mistral/mistral-small-3',
    taskRanks: { chat: 2, classification_extraction: 2, summarisation: 2, code_generation: 1, rag_qa: 2, agentic_multistep: 1 },
    rationale: 'Balanced mid/small model for structured extraction, RAG, and everyday chat.',
    source: 'https://mistral.ai/pricing/',
    checkedAt: PRICING_CHECKED_AT,
  },
  {
    modelId: 'mistral/ministral-8b',
    taskRanks: { chat: 1, classification_extraction: 1, summarisation: 1, code_generation: 1, rag_qa: 1, agentic_multistep: 1 },
    rationale: '8B edge model suited only for cheapest-that-works routing and tagging.',
    source: 'https://mistral.ai/pricing/',
    checkedAt: PRICING_CHECKED_AT,
  },
  {
    modelId: 'deepseek/deepseek-chat',
    taskRanks: { chat: 3, classification_extraction: 3, summarisation: 3, code_generation: 3, rag_qa: 3, agentic_multistep: 2 },
    rationale: 'Strong reasoning and coding at disruptive pricing; slightly below top on complex agentic loops.',
    source: 'https://api-docs.deepseek.com/quick_start/pricing',
    checkedAt: PRICING_CHECKED_AT,
  },
  {
    modelId: 'deepseek/deepseek-reasoner',
    taskRanks: { chat: 2, classification_extraction: 3, summarisation: 2, code_generation: 3, rag_qa: 2, agentic_multistep: 2 },
    rationale: 'R1 reasoning model; frontier-adequate for code and classification, mid-tier for chat/RAG.',
    source: 'https://artificialanalysis.ai/',
    checkedAt: PRICING_CHECKED_AT,
  },
  {
    modelId: 'deepseek/deepseek-chat-v2-5',
    taskRanks: { chat: 1, classification_extraction: 2, summarisation: 1, code_generation: 1, rag_qa: 1, agentic_multistep: 1 },
    rationale: 'Economy DeepSeek tier for simple extraction and cheapest-that-works routing.',
    source: 'https://api-docs.deepseek.com/quick_start/pricing',
    checkedAt: PRICING_CHECKED_AT,
  },
  {
    modelId: 'together/llama-3-70b',
    taskRanks: { chat: 2, classification_extraction: 2, summarisation: 2, code_generation: 2, rag_qa: 2, agentic_multistep: 1 },
    rationale: 'Proven 70B open-weight workhorse; good-enough across non-frontier tasks.',
    source: 'https://www.together.ai/pricing',
    checkedAt: PRICING_CHECKED_AT,
  },
  {
    modelId: 'together/llama-3-8b',
    taskRanks: { chat: 1, classification_extraction: 2, summarisation: 1, code_generation: 1, rag_qa: 1, agentic_multistep: 1 },
    rationale: '8B open-weight; good for simple extraction and cheapest-tier routing.',
    source: 'https://www.together.ai/pricing',
    checkedAt: PRICING_CHECKED_AT,
  },
  {
    modelId: 'together/llama-3-2-3b',
    taskRanks: { chat: 1, classification_extraction: 1, summarisation: 1, code_generation: 1, rag_qa: 1, agentic_multistep: 1 },
    rationale: '3B lightweight model suited only for cheapest-that-works tagging.',
    source: 'https://www.together.ai/pricing',
    checkedAt: PRICING_CHECKED_AT,
  },
];

export const TIER_BY_MODEL_ID: ReadonlyMap<string, ModelTaskTierEntry> = new Map(
  MODEL_TIERS.map((e) => [e.modelId, e])
);

export function modelMeetsQuality(modelId: string, taskType: TaskType, quality: QualityRequirement): boolean {
  const entry = TIER_BY_MODEL_ID.get(modelId);
  if (!entry) return false;
  return entry.taskRanks[taskType] >= QUALITY_TO_MIN_RANK[quality];
}
