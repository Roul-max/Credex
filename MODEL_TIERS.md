# Model Tiers & Capability Matrix

Every model in `backend/src/lib/data/models.ts` is assigned a **1–3 Capability Rank** per task type in `backend/src/lib/data/tiers.ts`:

- **Rank 3 (Frontier):** Meets `"must_stay_frontier"`, `"good_enough"`, and `"cheapest_that_works"`.
- **Rank 2 (Strong Mid-Tier):** Meets `"good_enough"` and `"cheapest_that_works"`.
- **Rank 1 (Economy / Lightweight):** Meets `"cheapest_that_works"` only.

---

## Benchmark & Leaderboard Sources

1. **LMSYS Chatbot Arena (LMArena)** — Crowdsourced human-preference Elo across Text, Coding, and Hard Prompts: https://arena.ai/ (checked 2026-12-13)
2. **Artificial Analysis Intelligence Index** — Composite reasoning, coding, math, science, and tool-use index + price/speed: https://artificialanalysis.ai/ (checked 2026-12-13)
3. **SWE-bench** — Software engineering benchmark for code generation and agentic tasks: https://www.swebench.com/ (checked 2026-12-13)
4. **Provider Model Cards & Docs:**
   - OpenAI: https://platform.openai.com/docs/models
   - Anthropic: https://www.anthropic.com/pricing
   - Google Gemini: https://ai.google.dev/gemini-api/docs/pricing
   - Mistral: https://docs.mistral.ai/
   - DeepSeek: https://api-docs.deepseek.com/quick_start/pricing
   - Together AI: https://www.together.ai/pricing

---

## Tier Placement by Task Type

| Model | Chat | Classification / Extraction | Summarisation | Code Gen | RAG / Q&A | Agentic / Multi-step | Primary Source |
|:---|:---:|:---:|:---:|:---:|:---:|:---:|:---|
| **GPT-4o** | 3 | 3 | 3 | 3 | 3 | 3 | Artificial Analysis / LMArena |
| **GPT-4o mini** | 2 | 3 | 2 | 2 | 2 | 2 | OpenAI Model Docs |
| **GPT-3.5 Turbo** | 1 | 2 | 1 | 1 | 1 | 1 | OpenAI Model Docs |
| **Claude 3.5 Sonnet** | 3 | 3 | 3 | 3 | 3 | 3 | LMArena / SWE-bench |
| **Claude 3.5 Haiku** | 2 | 3 | 2 | 2 | 2 | 2 | Anthropic Docs |
| **Claude 3 Haiku** | 1 | 2 | 1 | 1 | 1 | 1 | Anthropic Docs |
| **Gemini 1.5 Pro** | 3 | 3 | 3 | 3 | 3 | 3 | Artificial Analysis |
| **Gemini 1.5 Flash** | 2 | 3 | 3 | 2 | 3 | 2 | Google AI Docs |
| **Gemini 1.5 Flash-8B** | 1 | 2 | 2 | 1 | 2 | 1 | Google AI Docs |
| **Mistral Large 2** | 2 | 3 | 3 | 2 | 3 | 2 | Mistral Docs |
| **Mistral Small 3** | 2 | 2 | 2 | 1 | 2 | 1 | Mistral Docs |
| **Ministral 8B** | 1 | 1 | 1 | 1 | 1 | 1 | Mistral Docs |
| **DeepSeek V3** | 3 | 3 | 3 | 3 | 3 | 2 | DeepSeek Docs / LMArena |
| **DeepSeek R1** | 2 | 3 | 2 | 3 | 2 | 2 | Artificial Analysis |
| **DeepSeek V2.5** | 1 | 2 | 1 | 1 | 1 | 1 | DeepSeek Docs |
| **Llama 3 70B** | 2 | 2 | 2 | 2 | 2 | 1 | Together AI Catalog |
| **Llama 3 8B** | 1 | 2 | 1 | 1 | 1 | 1 | Together AI Catalog |
| **Llama 3.2 3B** | 1 | 1 | 1 | 1 | 1 | 1 | Together AI Catalog |

---

## Where Engineering Judgment Was Used

1. **Task-differentiated frontier thresholds:** Models like `GPT-4o mini`, `Gemini 1.5 Flash`, and `Claude 3.5 Haiku` earn Rank 3 on classification/extraction (where structured output with schema validation makes quality easy to verify and retry) while sitting at Rank 2 on open-ended chat and agentic loops. This prevents recommending a mid-tier model for complex tool-use chains while safely unlocking major savings on extraction/RAG.

2. **Conservative open-weight placement:** `Llama 3 70B` is placed at Rank 2 across most tasks (good-enough quality), while `Llama 3 8B` and `Llama 3.2 3B` are restricted to Rank 1 (`cheapest_that_works`) so high-stakes customer chat is never silently downgraded to a small open-weight model.

3. **DeepSeek R1 code generation at Rank 3:** R1 is a reasoning model that performs exceptionally well on code generation benchmarks (competitive with Claude 3.5 Sonnet on SWE-bench). It is placed at Rank 3 for `code_generation` despite being the "mid-tier" DeepSeek model by price, because its reasoning capability genuinely matches frontier models on this specific task.

4. **Cost-of-failure asymmetry for agentic tasks:** `agentic_multistep` has the strictest Rank 3 gating — only GPT-4o, Claude 3.5 Sonnet, Gemini 1.5 Pro, and DeepSeek V3 qualify. Errors in multi-step agentic loops compound across turns, making quality regression more costly than in single-turn tasks.
