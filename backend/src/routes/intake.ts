import { Router, type Request, type Response } from 'express';
import Groq from 'groq-sdk';
import { z } from 'zod';
import { WorkloadInputSchema } from '../lib/cost-engine/schema.js';
import { MODELS } from '../lib/data/models.js';
import { getDailyAiSpend, logAiUsage } from '../lib/db/client.js';

const router = Router();
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY ?? '' });

const DAILY_CAP_USD = parseFloat(process.env.AI_DAILY_SPEND_CAP_USD ?? '5');
const AI_ENABLED = process.env.AI_INTAKE_ENABLED !== 'false';
const MAX_INPUT_CHARS = 2000;
// Groq llama-3.3-70b-versatile pricing: $0.59/1M input, $0.79/1M output
const COST_PER_INPUT_TOKEN = 0.59 / 1_000_000;
const COST_PER_OUTPUT_TOKEN = 0.79 / 1_000_000;

const modelList = MODELS.map((m) => `${m.id} (${m.displayName})`).join(', ');

const SYSTEM_PROMPT = `You are a JSON extraction assistant for TokenTrim, an LLM cost optimizer.
Extract workload lines from the user's description and return ONLY valid JSON matching the schema below.
Available model IDs: ${modelList}

Rules:
- Map described models to the closest available model ID from the list above.
- If the user says "GPT-4" map to openai/gpt-4o. If "Claude" map to anthropic/claude-3-5-sonnet. If "Gemini" map to google/gemini-1-5-pro.
- Estimate token counts from context clues: "short" ≈ 200 tokens, "medium" ≈ 500, "long" ≈ 1500, "very long" ≈ 3000.
- If a system prompt is mentioned, set cachedPrefixFraction to 0.3–0.6.
- If "nightly", "batch", or "async" is mentioned, set batchableFraction to 0.8–1.0.
- Mark inferred: true on every field you estimated rather than read directly.
- Generate a short unique id for each line (e.g. "line-1").

Output schema (JSON only, no markdown):
{
  "lines": [
    {
      "id": "string",
      "label": "string (short description)",
      "modelId": "string (from available model IDs)",
      "requestsPerMonth": number,
      "avgInputTokens": number,
      "avgOutputTokens": number,
      "taskType": "chat" | "classification_extraction" | "summarisation" | "code_generation" | "rag_qa" | "agentic_multistep",
      "qualityRequirement": "must_stay_frontier" | "good_enough" | "cheapest_that_works",
      "cachedPrefixFraction": number (0-1),
      "batchableFraction": number (0-1),
      "inferred": true
    }
  ]
}`;

const DescribeSchema = z.object({
  description: z.string().min(10).max(MAX_INPUT_CHARS),
});

router.post('/', async (req: Request, res: Response) => {
  if (!AI_ENABLED) {
    return res.status(503).json({ error: 'AI intake is disabled.', fallback: true });
  }

  const parsed = DescribeSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Description must be 10–2000 characters.', fallback: true });
  }

  // Daily spend cap check
  try {
    const spent = await getDailyAiSpend();
    if (spent >= DAILY_CAP_USD) {
      return res.status(429).json({ error: 'Daily AI spend cap reached. Try again tomorrow.', fallback: true });
    }
  } catch {
    // DB unavailable — allow through conservatively
  }

  let rawText = '';
  let inputTokens = 0;
  let outputTokens = 0;

  try {
    if (!process.env.GROQ_API_KEY) {
      console.error('[intake] GROQ_API_KEY is not set');
      return res.status(500).json({ error: 'AI intake is not configured.', fallback: true });
    }

    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: 'User description:\n' + parsed.data.description },
      ],
      temperature: 0.1,
      response_format: { type: 'json_object' },
    });

    rawText = response.choices[0]?.message?.content ?? '';
    inputTokens = response.usage?.prompt_tokens ?? 0;
    outputTokens = response.usage?.completion_tokens ?? 0;

    const estimatedCost = inputTokens * COST_PER_INPUT_TOKEN + outputTokens * COST_PER_OUTPUT_TOKEN;

    // Parse and validate
    let parsed2: unknown;
    try {
      parsed2 = JSON.parse(rawText);
    } catch {
      throw new Error('LLM returned non-JSON output');
    }

    const validated = WorkloadInputSchema.safeParse(parsed2);
    if (!validated.success) {
      logAiUsage('llama-3.3-70b-versatile', inputTokens, outputTokens, estimatedCost, 'repaired').catch(() => {});
      return res.status(422).json({
        error: 'Could not extract a valid workload from your description. Please fill the form manually.',
        fallback: true,
        validationErrors: validated.error.flatten(),
      });
    }

    logAiUsage('llama-3.3-70b-versatile', inputTokens, outputTokens, estimatedCost, 'success').catch(() => {});
    return res.json({ workload: validated.data });

  } catch (err) {
    const estimatedCost = inputTokens * COST_PER_INPUT_TOKEN + outputTokens * COST_PER_OUTPUT_TOKEN;
    await logAiUsage('llama-3.3-70b-versatile', inputTokens, outputTokens, estimatedCost, 'failed').catch(() => {});
    console.error('[intake] error:', err instanceof Error ? err.message : err);
    return res.status(500).json({
      error: 'AI intake failed. Please fill the form manually.',
      fallback: true,
    });
  }
});

export default router;
