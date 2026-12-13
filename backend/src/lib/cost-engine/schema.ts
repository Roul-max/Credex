import { z } from 'zod';

const taskTypes = ['chat', 'classification_extraction', 'summarisation', 'code_generation', 'rag_qa', 'agentic_multistep'] as const;
const qualityRequirements = ['must_stay_frontier', 'good_enough', 'cheapest_that_works'] as const;

export const WorkloadLineSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1).max(120),
  modelId: z.string().min(1),
  requestsPerMonth: z.number().int().positive().max(1_000_000_000),
  avgInputTokens: z.number().int().positive().max(2_000_000),
  avgOutputTokens: z.number().int().positive().max(2_000_000),
  taskType: z.enum(taskTypes),
  qualityRequirement: z.enum(qualityRequirements),
  cachedPrefixFraction: z.number().min(0).max(1),
  batchableFraction: z.number().min(0).max(1),
  inferred: z.boolean().optional(),
});

export const WorkloadInputSchema = z.object({
  lines: z.array(WorkloadLineSchema).min(1).max(20),
});

export type ValidatedWorkloadInput = z.infer<typeof WorkloadInputSchema>;
