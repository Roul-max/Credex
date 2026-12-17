# Prompts

## AI Intake Prompt

Used in `backend/src/routes/intake.ts`. Sent to Groq (`openai/gpt-oss-120b`) with `temperature: 0.1`. Groq returns plain JSON reliably when the system prompt instructs "JSON only, no markdown".

### System Prompt

```
You are a JSON extraction assistant for TokenTrim, an LLM cost optimizer.
Extract workload lines from the user's description and return ONLY valid JSON matching the schema below.
Available model IDs: openai/gpt-4o (GPT-4o), openai/gpt-4o-mini (GPT-4o mini), openai/gpt-3.5-turbo (GPT-3.5 Turbo), anthropic/claude-3-5-sonnet (Claude 3.5 Sonnet), anthropic/claude-3-5-haiku (Claude 3.5 Haiku), anthropic/claude-3-haiku (Claude 3 Haiku), google/gemini-1-5-pro (Gemini 1.5 Pro), google/gemini-1-5-flash (Gemini 1.5 Flash), google/gemini-1-5-flash-8b (Gemini 1.5 Flash-8B), mistral/mistral-large-2 (Mistral Large 2), mistral/mistral-small-3 (Mistral Small 3), mistral/ministral-8b (Ministral 8B), deepseek/deepseek-chat (DeepSeek V3), deepseek/deepseek-reasoner (DeepSeek R1), deepseek/deepseek-chat-v2-5 (DeepSeek V2.5), together/llama-3-70b (Llama 3 70B), together/llama-3-8b (Llama 3 8B), together/llama-3-2-3b (Llama 3.2 3B)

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
}
```

### Output Schema (Zod, in `backend/src/lib/cost-engine/schema.ts`)

```typescript
const WorkloadLineSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1).max(120),
  modelId: z.string().min(1),
  requestsPerMonth: z.number().int().positive().max(1_000_000_000),
  avgInputTokens: z.number().int().positive().max(2_000_000),
  avgOutputTokens: z.number().int().positive().max(2_000_000),
  taskType: z.enum(['chat', 'classification_extraction', 'summarisation', 'code_generation', 'rag_qa', 'agentic_multistep']),
  qualityRequirement: z.enum(['must_stay_frontier', 'good_enough', 'cheapest_that_works']),
  cachedPrefixFraction: z.number().min(0).max(1),
  batchableFraction: z.number().min(0).max(1),
  inferred: z.boolean().optional(),
});
```

---

## Why This Prompt Was Written This Way

1. **Explicit model ID list in the prompt.** Early versions just said "use the correct model ID" — the LLM hallucinated IDs like `gpt-4-turbo` or `claude-3-opus` that don't exist in our catalog. Embedding the full list with display names eliminated this.

2. **Token count heuristics baked in.** Users never say "500 tokens" — they say "short messages" or "long documents". The heuristic table (`"short" ≈ 200 tokens`) gives the model a consistent mapping and reduces variance across runs.

3. **`temperature: 0.1` not 0.** Zero temperature occasionally causes the model to refuse ambiguous inputs entirely. 0.1 gives slight flexibility while keeping outputs deterministic enough for schema validation.

4. **"JSON only, no markdown" instruction in the system prompt** prevents the model from wrapping output in markdown fences. Groq's hosted models follow this reliably; early versions without the explicit instruction occasionally returned ` ```json ... ``` ` blocks that broke `JSON.parse`.

5. **`inferred: true` on all fields.** This surfaces in the UI as "AI inferred" badges, prompting users to review and correct values before the cost calculation runs. It also signals to the Zod validator which fields came from estimation vs. direct reading.

---

## What Didn't Work

1. **Asking for confidence scores per field.** An early version asked the model to return `{ value, confidence: 0-1 }` per field. The schema became deeply nested, Zod validation was complex, and the confidence scores were not calibrated. Dropped in favour of a single `inferred: boolean`.

2. **Single-turn concatenation.** Tested concatenating everything into one user turn vs. a proper system/user split. The system/user split performed better — the model respected the JSON-only constraint more consistently when the schema was in the system role.

3. **Asking the model to validate its own output.** An early version added "Verify that all modelIds are from the list before responding." This added ~200 tokens of reasoning to the output and occasionally caused the model to return explanatory text before the JSON. Removed — Zod validation on the backend is the correct place for this check.

---

## Input That Broke an Early Version

**Input:** `"We use Claude for everything — about 50k API calls a month"`

**Early version output:**
```json
{ "lines": [{ "modelId": "claude-3-opus-20240229", ... }] }
```

`claude-3-opus-20240229` is not in our catalog. Zod rejected it, the user saw a fallback error.

**Fix:** Added the full model ID list to the prompt with explicit mapping rules (`"If 'Claude' map to anthropic/claude-3-5-sonnet"`). Now returns `anthropic/claude-3-5-sonnet` correctly.
