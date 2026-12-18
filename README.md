# TokenTrim — Free LLM Cost Optimizer

> Built by Rohit for the Meterline Web Dev Intern Assignment (Round 1)

TokenTrim tells engineers and founders exactly how much they're overpaying on LLM API bills — and which levers will close the gap. Describe your workload in plain English, get an instant deterministic cost breakdown across 6 providers, and see your potential savings from model downgrade, prompt caching, batch pricing, intelligent routing, and committed capacity.

**Live:** https://credexxx.vercel.app

---

## What it does

1. **AI intake** — describe your workload in plain English; Groq extracts structured fields with Zod validation and graceful fallback to manual form
2. **Cost engine** — deterministic TypeScript arithmetic, no LLM in the math; 5 levers applied sequentially with no double-counting
3. **Results page** — headline savings, lever bar chart, per-line breakdown with top 3 model options, honest low-savings message
4. **Lead capture** — email + optional company/role/spend band; stored in Supabase, report delivered via Resend
5. **Shareable URL** — every report gets a public `/r/:id` with dynamic OG image showing the savings figure

---

## Screenshots

> _Screenshots to be added after final deployment review._
> Suggested: (1) builder with AI intake, (2) results headline, (3) lever chart, (4) per-line breakdown

**Demo video:** _[Loom link — to be added]_

---

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15, React 19, TypeScript, Tailwind CSS v4 |
| Backend | Express, Node.js, TypeScript |
| AI intake | Groq (`openai/gpt-oss-120b`), Zod schema validation |
| Database | Supabase (Postgres + RLS) |
| Email | Resend |
| Tests | Vitest v2 — 15 tests, all passing |
| CI | GitHub Actions (typecheck + lint + test on every push) |
| Deploy | Vercel (frontend) + Render (backend) |

---

## Quick Start

### Prerequisites

- Node.js 20+
- [Groq API key](https://console.groq.com/keys) — free tier works
- [Supabase project](https://supabase.com) — free tier works
- [Resend account](https://resend.com) — free tier works

### 1. Clone and install

```bash
git clone https://github.com/Roul-max/Credex
cd Credex

cd backend && npm install
cd ../frontend && npm install
```

### 2. Environment variables

**`backend/.env`** (copy from `backend/.env.example`):

```env
PORT=4000
FRONTEND_URL=http://localhost:3000
GROQ_API_KEY=your_groq_api_key
AI_INTAKE_ENABLED=true
AI_DAILY_SPEND_CAP_USD=5.00
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
RESEND_API_KEY=your_resend_api_key
RESEND_FROM_EMAIL=TokenTrim <reports@yourdomain.com>
```

**`frontend/.env.local`** (copy from `frontend/.env.example`):

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Set up Supabase

Run `supabase/schema.sql` in your Supabase SQL editor. Creates `reports`, `leads`, `ai_usage_logs`, and `rate_limits` tables with RLS policies.

### 4. Run locally

```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Run tests

```bash
cd backend && npm test
# Expected: 15 tests passing
```

### 6. Deploy

- **Backend** → Render / Railway / Fly.io. Set all env vars from step 2.
- **Frontend** → Vercel. Set `NEXT_PUBLIC_API_URL` to your backend URL.

---

## Environment Variables

| Variable | Where | Required | Description |
|---|---|---|---|
| `GROQ_API_KEY` | backend | ✅ | Groq API key for AI intake |
| `AI_DAILY_SPEND_CAP_USD` | backend | ✅ | Hard daily spend cap — default `5.00` |
| `AI_INTAKE_ENABLED` | backend | ✅ | Set `false` to disable AI intake entirely |
| `SUPABASE_URL` | backend | ✅ | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | backend | ✅ | Service role key — never exposed to client |
| `RESEND_API_KEY` | backend | ✅ | Resend API key for transactional email |
| `RESEND_FROM_EMAIL` | backend | ✅ | From address — requires verified domain on paid Resend |
| `NEXT_PUBLIC_API_URL` | frontend | ✅ | Backend base URL |
| `NEXT_PUBLIC_APP_URL` | frontend | ✅ | Frontend public URL — used for OG tags |

---

## Architecture

```
Frontend (Next.js / Vercel)
  ├── / — workload builder + AI intake
  ├── /report/[id] — results page
  └── /r/[id] — shareable URL with OG metadata

Backend (Express / Render)
  ├── POST /api/intake — Groq call + Zod validation + spend cap
  ├── POST /api/report — cost engine + Supabase save
  ├── POST /api/lead — Supabase + Resend email
  └── GET  /api/og/:id — dynamic SVG OG image

Cost engine (deterministic, no LLM)
  downgrade → caching → batch → routing → committed capacity
```

Full system diagram, data flow, and scaling plan: [`ARCHITECTURE.md`](./ARCHITECTURE.md)

---

## Decisions

**1. True frontend/backend split over Next.js API routes.**
The $5/day spend cap and per-IP rate limiting need a persistent server process. Next.js serverless functions don't share state across instances. An explicit Express server on Render makes the spend cap, rate limiter, and Supabase service-role key handling auditable and leak-proof.

**2. Deterministic cost engine — no LLM in the math.**
Every savings figure is pure TypeScript arithmetic with explicit lever ordering. A user who runs the same inputs twice gets the same number. LLM is used only for plain-English intake, where Zod validation and graceful fallback keep it safe. Knowing where *not* to use AI is the point.

**3. Lever ordering: downgrade first, committed last.**
Caching savings on a model you've already replaced aren't real savings. Downgrade runs first, then caching and batch are computed on the *recommended* model's cost, then routing, then Meterline's 20% committed discount on top. A unit test explicitly proves no double-counting.

**4. Groq for AI intake.**
Fast, cheap structured extraction. The `openai/gpt-oss-120b` model via Groq costs ~$0.00035/call. The $5/day cap allows ~14,000 intake calls before hitting the limit. "JSON only, no markdown" system prompt instruction gives reliable output without needing a special MIME type parameter.

**5. Supabase over Firebase.**
Postgres gives typed schema, RLS policies that block anon reads of the `leads` table, and a single SQL file that documents the entire data model. The `reports` table is publicly readable (sanitized — no email/company) so shareable URLs work without auth.

---

## Tests

15 tests in `backend/tests/engine.test.ts`, run with Vitest v2.

```bash
cd backend && npm test
```

Covers: data integrity (6 providers, 18+ models), base cost calculation, all 5 levers, no-double-counting proof, multi-line aggregation, and 4 LLM output schema validation cases.

Full test documentation: [`TESTS.md`](./TESTS.md)

---

## Required Files

| File | Description |
|---|---|
| [`ARCHITECTURE.md`](./ARCHITECTURE.md) | System diagram, data flow, stack rationale, scaling plan |
| [`BUILD_LOG.md`](./BUILD_LOG.md) | Day-by-day build log across 6 days |
| [`DEVLOG.md`](./DEVLOG.md) | Dev log (mirrors BUILD_LOG.md) |
| [`RETRO.md`](./RETRO.md) | Retrospective — bugs, reversals, prompt evolution, AI tool usage |
| [`TESTS.md`](./TESTS.md) | All 15 tests documented with coverage notes |
| [`PRICING_SOURCES.md`](./PRICING_SOURCES.md) | Every price with official URL and check date |
| [`MODEL_TIERS.md`](./MODEL_TIERS.md) | Quality tiers per task type with benchmark sources |
| [`PROMPTS.md`](./PROMPTS.md) | Full intake prompt, output schema, iteration history |
| [`GTM.md`](./GTM.md) | Go-to-market plan — target user, channels, first 100 users |
| [`UNIT_ECONOMICS.md`](./UNIT_ECONOMICS.md) | LTV, CAC, conversion rates, $1M ARR path |
| [`CUSTOMER_CONVERSATIONS.md`](./CUSTOMER_CONVERSATIONS.md) | 3 real user interviews with direct quotes |
| [`LANDING_COPY.md`](./LANDING_COPY.md) | Hero copy, CTA, social proof, FAQ |
| [`METRICS.md`](./METRICS.md) | North Star metric, input metrics, instrumentation plan |
