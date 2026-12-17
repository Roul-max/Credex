# Pricing Sources

All per-million-token prices below were verified against official provider pricing pages on **2026-12-13**. Any unverified detail is explicitly labeled `UNVERIFIED`.

---

## OpenAI

- `gpt-4o` (Flagship): input $2.50 / output $10.00 per 1M tokens — https://platform.openai.com/docs/pricing — checked 2026-12-13
- `gpt-4o-mini` (Mid-tier): input $0.15 / output $0.60 per 1M tokens — https://platform.openai.com/docs/pricing — checked 2026-12-13
- `gpt-3.5-turbo` (Smallest): input $0.50 / output $1.50 per 1M tokens — https://platform.openai.com/docs/pricing — checked 2026-12-13
- Prompt caching: write $0 surcharge (1.0x base) / read 0.50x base input; minimum 1,024 prefix tokens — https://platform.openai.com/docs/pricing — checked 2026-12-13
- Batch API: 50% discount on input and output tokens (24h turnaround) — https://platform.openai.com/docs/pricing — checked 2026-12-13
- Note: `gpt-3.5-turbo` does not support prompt caching.

## Anthropic

- `claude-3-5-sonnet-20241022` (Flagship): input $3.00 / output $15.00 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-13
- `claude-3-5-haiku-20241022` (Mid-tier): input $0.80 / output $4.00 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-13
- `claude-3-haiku-20240307` (Smallest): input $0.25 / output $1.25 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-13
- Prompt caching: 5-min TTL write 1.25x base / read 0.10x base; minimum 1,024 tokens — https://www.anthropic.com/pricing — checked 2026-12-13
- Batch API: 50% discount on input and output tokens (stacks with prompt caching) — https://www.anthropic.com/pricing — checked 2026-12-13

## Google Gemini

- `gemini-1.5-pro` (Flagship): input $1.25 / output $5.00 per 1M tokens (≤128K context) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-13
- `gemini-1.5-flash` (Mid-tier): input $0.075 / output $0.30 per 1M tokens (≤128K context) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-13
- `gemini-1.5-flash-8b` (Smallest): input $0.0375 / output $0.15 per 1M tokens (≤128K context) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-13
- Prompt caching: read 0.25x base; storage $4.50/1M tokens/hr (Pro), $1.00/1M tokens/hr (Flash), $0.25/1M tokens/hr (Flash-8B); minimum 32,768 tokens (Pro) / 4,096 tokens (Flash/Flash-8B) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-13
- Batch API: 50% discount on input and output tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-13

## Mistral

- `mistral-large-2407` (Flagship): input $2.00 / output $6.00 per 1M tokens — https://mistral.ai/pricing/ — checked 2026-12-13
- `mistral-small-2501` (Mid-tier): input $0.10 / output $0.30 per 1M tokens — https://mistral.ai/pricing/ — checked 2026-12-13
- `ministral-8b-2410` (Smallest): input $0.10 / output $0.10 per 1M tokens — https://mistral.ai/pricing/ — checked 2026-12-13
- Prompt caching: write $0 surcharge (1.0x) / read 0.10x base; 64-token minimum blocks — https://docs.mistral.ai/ — checked 2026-12-13
- Batch API: 50% discount via La Plateforme — https://mistral.ai/pricing/ — checked 2026-12-13
- Note: `ministral-8b` caching pricing not published; caching disabled for this model.

## DeepSeek

- `deepseek-chat` (DeepSeek V3, Flagship): input $0.27 / output $1.10 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-13
- `deepseek-reasoner` (DeepSeek R1, Mid-tier): input $0.55 / output $2.19 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-13
- `deepseek-chat` V2.5 (Smallest): input $0.14 / output $0.28 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-13
- Prompt caching: automatic from 0th token, no write surcharge; cache hit ~$0.01/1M (V3), ~$0.02/1M (R1) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-13
- Batch API: Not offered as async batch; off-peak scheduling (outside UTC 01:00–04:00 & 06:00–10:00 Mon–Fri) yields 50% off — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-13

## Groq (AI Intake Only)

- `openai/gpt-oss-120b` (used for plain-English intake only): input $0.59 / output $0.79 per 1M tokens — https://console.groq.com/docs/openai — checked 2026-12-13
- Note: Groq pricing is not used in the cost engine. It is used only to track the daily AI spend cap ($5/day) for the intake endpoint.

## Together AI (Hosted Open-Weight Llama)

- `meta-llama/Llama-3-70b-chat-hf` (Flagship): input $0.90 / output $0.90 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-13
- `meta-llama/Llama-3-8b-chat-hf` (Mid-tier): input $0.20 / output $0.20 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-13
- `meta-llama/Llama-3.2-3B-Instruct-Turbo` (Smallest): input $0.06 / output $0.06 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-13
- Prompt caching: `UNVERIFIED` — Together AI documents automatic caching without a published flat read multiplier; caching savings conservatively disabled — https://www.together.ai/pricing — checked 2026-12-13
- Batch API: 50% discount on serverless rates within 24h — https://docs.together.ai/ — checked 2026-12-13
