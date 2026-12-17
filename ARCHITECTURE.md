# Architecture

## System Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND (Next.js)                        │
│  ┌──────────────┐   ┌──────────────────┐   ┌─────────────────┐  │
│  │  / (builder) │   │ /report/[id]     │   │ /r/[id]         │  │
│  │  Workload    │   │ Results page     │   │ Shareable URL   │  │
│  │  form +      │   │ Lever chart      │   │ OG metadata     │  │
│  │  AI intake   │   │ Lead capture     │   │ → redirect      │  │
│  └──────┬───────┘   └────────┬─────────┘   └────────┬────────┘  │
│         │                    │                       │           │
└─────────┼────────────────────┼───────────────────────┼───────────┘
          │ POST /api/intake   │ GET /api/report/:id   │ GET /api/og/:id
          │ POST /api/report   │                       │
          ▼                    ▼                       ▼
┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND (Express + Node)                    │
│                                                                  │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────┐  ┌─────────┐  │
│  │ /api/intake │  │ /api/report  │  │ /api/lead│  │/api/og  │  │
│  │ Rate limit  │  │ Rate limit   │  │Rate limit│  │SVG gen  │  │
│  │ Groq call   │  │ Cost engine  │  │Supabase  │  │         │  │
│  │ Zod validate│  │ Supabase save│  │Resend    │  │         │  │
│  └──────┬──────┘  └──────┬───────┘  └────┬─────┘  └─────────┘  │
│         │                │               │                       │
│         ▼                ▼               ▼                       │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │              lib/cost-engine/engine.ts                   │    │
│  │  Deterministic: downgrade → caching → batch →           │    │
│  │  routing → committed capacity (no LLM, no randomness)   │    │
│  └─────────────────────────────────────────────────────────┘    │
└──────────────────────────┬──────────────────────────────────────┘
                           │
          ┌────────────────┼────────────────┐
          ▼                ▼                ▼
   ┌─────────────┐  ┌───────────┐  ┌──────────────┐
   │  Supabase   │  │   Groq    │  │    Resend     │
   │  Postgres   │  │ gpt-oss-  │  │  Email API    │
   │  (reports,  │  │ 120b      │  │  (report      │
   │   leads,    │  │ (intake   │  │   delivery)   │
   │   logs)     │  │  only)    │  └──────────────┘
   └─────────────┘  └───────────┘
```

## Data Flow: Plain-English Input → Final Report

1. **User types description** in the AI intake textarea on the frontend.
2. **Frontend POSTs** `{ description }` to `POST /api/intake` (rate-limited: 10/IP/hr).
3. **Backend checks daily spend cap** against `ai_usage_logs` in Supabase. If cap hit → 429, frontend falls back to manual form.
4. **Groq (`openai/gpt-oss-120b`)** receives the system prompt + user description, returns JSON ("JSON only, no markdown" instruction in system prompt).
5. **Zod validates** the JSON against `WorkloadInputSchema`. If invalid → 422, frontend shows error and falls back to manual form.
6. **Frontend shows extracted fields** with "AI inferred" badges. User reviews and edits before submitting.
7. **User clicks "Calculate"** → frontend POSTs `{ lines }` to `POST /api/report`.
8. **Cost engine runs deterministically**: for each line, applies 5 levers in order, returns `ReportResult`.
9. **Report saved to Supabase** `reports` table (sanitized — no email/PII).
10. **Frontend redirects** to `/report/:id` which fetches and renders the result.
11. **User optionally submits email** → `POST /api/lead` → saved to `leads` table → Resend sends report email.
12. **Shareable URL** `/r/:id` has dynamic OG metadata (title + savings figure + SVG image from `/api/og/:id`).

## Stack Rationale

- **Next.js 15 (frontend):** App Router gives per-page metadata for OG tags on shareable URLs. React Server Components handle the `/r/[id]` OG metadata generation at the edge without a client bundle.
- **Express + Node (backend):** Explicit, auditable server. Rate limiting, spend cap enforcement, and Supabase service-role key handling are all in one place with no risk of accidental client exposure.
- **TypeScript throughout:** Shared types between frontend (`frontend/lib/types.ts`) and backend (`backend/src/lib/data/types.ts`) prevent API contract drift.
- **Supabase (Postgres):** RLS policies ensure `leads` is never readable by anon clients. `reports` is publicly readable (sanitized). Single SQL file documents the full schema.
- **Groq (`openai/gpt-oss-120b`) for intake:** Fast inference, cheap structured extraction. "JSON only, no markdown" system prompt instruction gives reliable output without needing a special MIME type parameter. Zod validation catches hallucinations.
- **Recharts for the lever chart:** Lightweight, tree-shakeable, works with React 19.

## How LLM Cost and Latency Are Bounded

- **Hard daily spend cap:** `getDailyAiSpend()` queries `ai_usage_logs` before every Groq call. If `>= $5`, returns 429 immediately.
- **Per-IP rate limit:** 10 intake requests/IP/hour via `express-rate-limit`.
- **Max input length:** 2000 characters enforced in both frontend (`maxLength`) and backend (Zod schema).
- **Model choice:** Groq `openai/gpt-oss-120b` at $0.59/1M input, $0.79/1M output. A 2000-char description ≈ 500 tokens ≈ $0.00035/call. The $5 cap allows ~14,000 calls/day before hitting the limit.
- **Timeout:** Express default 5s timeout on the Groq call; on timeout, returns `{ fallback: true }`.

## Scaling to 10,000 Reports/Day

1. **Cost engine is stateless pure functions** — horizontally scalable with zero changes. Deploy backend to multiple instances behind a load balancer.
2. **Replace in-memory rate limiting** with Redis (Upstash) so limits are shared across instances.
3. **Add a CDN layer** (Cloudflare) in front of the frontend and cache `/api/og/:id` responses (already has `Cache-Control: public, max-age=3600`).
4. **Supabase connection pooling** via PgBouncer (built into Supabase) handles concurrent DB writes from multiple backend instances.
5. **Queue report saves** — at high volume, fire-and-forget the Supabase write and return the result immediately; a background worker persists it.
6. **Groq spend cap** becomes a Redis counter (atomic increment) rather than a DB query to avoid race conditions at high concurrency.
