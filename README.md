# TokenTrim by Meterline — Free LLM Cost Optimizer

TokenTrim is a free web tool that tells any engineer or founder exactly how much they're overpaying on LLM API bills and which levers (model downgrade, prompt caching, batch pricing, routing, committed capacity) will close the gap. It is also a lead-generation asset for Meterline, which sells committed-use API capacity at a discount.

**Who it's for:** Engineers and founders who pay $100–$10k+/month in LLM API costs and have never had time to audit which cheaper model would do the same job.

---

## Screenshots

> _Add screenshots after first deployment. Suggested shots: (1) workload builder with AI intake, (2) results page headline numbers, (3) lever chart, (4) per-line breakdown with model options._

**Demo video:** _[Add Loom/YouTube link after recording]_

**Live URL:** _[Add Vercel/Render URL after deployment]_

---

## Quick Start

### Prerequisites
- Node.js 20+
- A Gemini API key (free tier works)
- Supabase project (free tier works)
- Resend account (free tier works)

### 1. Clone and install

```bash
git clone https://github.com/your-username/tokentrim
cd tokentrim

# Install backend deps
cd backend && npm install

# Install frontend deps
cd ../frontend && npm install
```

### 2. Configure environment variables

**Backend** — copy `backend/.env.example` to `backend/.env`:

```
PORT=4000
FRONTEND_URL=http://localhost:3000
GEMINI_API_KEY=your_gemini_api_key
AI_INTAKE_ENABLED=true
AI_DAILY_SPEND_CAP_USD=5.00
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
RESEND_API_KEY=your_resend_api_key
RESEND_FROM_EMAIL=TokenTrim <reports@yourdomain.com>
```

**Frontend** — copy `frontend/.env.example` to `frontend/.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Set up Supabase

Run `supabase/schema.sql` in your Supabase SQL editor to create the `reports`, `leads`, `ai_usage_logs`, and `rate_limits` tables with RLS enabled.

### 4. Run locally

```bash
# Terminal 1 — backend
cd backend && npm run dev

# Terminal 2 — frontend
cd frontend && npm run dev
```

Open http://localhost:3000.

### 5. Run tests

```bash
cd backend && npm test
```

### 6. Deploy

**Backend** — deploy to Render, Railway, or Fly.io. Set all env vars from step 2.

**Frontend** — deploy to Vercel. Set `NEXT_PUBLIC_API_URL` to your backend URL.

---

## Environment Variables Reference

| Variable | Where | Required | Description |
|---|---|---|---|
| `GEMINI_API_KEY` | backend | Yes | Gemini API key for AI intake |
| `AI_DAILY_SPEND_CAP_USD` | backend | Yes | Hard daily spend cap on LLM key (default $5) |
| `SUPABASE_URL` | backend | Yes | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | backend | Yes | Supabase service role key (server-side only) |
| `RESEND_API_KEY` | backend | Yes | Resend API key for transactional email |
| `NEXT_PUBLIC_API_URL` | frontend | Yes | Backend API base URL |
| `NEXT_PUBLIC_APP_URL` | frontend | Yes | Frontend public URL (for OG tags) |

---

## Decisions

1. **True frontend/backend split over Next.js API routes.** The assignment requires a server-side LLM call with a hard spend cap and rate limiting. Separating into an Express backend makes the spend cap, IP rate limiting, and Supabase service-role key handling explicit and auditable — no risk of accidentally leaking secrets through Next.js server components or edge functions.

2. **Deterministic cost engine, no LLM in the math.** Every savings calculation is pure TypeScript arithmetic with explicit lever ordering (downgrade → caching → batch → routing → committed). This makes the output auditable, testable, and reproducible — a user who runs the same inputs twice gets the same number. LLM is used only for the plain-English intake, where structured output + Zod validation + graceful fallback keeps it safe.

3. **Lever ordering: downgrade first, committed last.** Caching savings on a model you've already replaced are not real savings. So downgrade runs first, then caching and batch are computed on the recommended model's cost, then routing, then Meterline's committed discount on top. This prevents double-counting and makes the math defensible.

4. **Gemini 1.5 Flash for AI intake, not GPT-4o.** Flash is ~20x cheaper per token than GPT-4o for this structured extraction task, and the $5/day hard cap means a cost spike from a bad actor is bounded. The intake prompt uses `responseMimeType: 'application/json'` for structured output, and Zod validates the schema before any cost is calculated.

5. **Supabase over Firebase for the backend store.** Postgres gives us typed schema, RLS policies that prevent anon reads of the `leads` table, and a single SQL file (`supabase/schema.sql`) that documents the entire data model. The `reports` table is publicly readable (sanitized — no email/company) so shareable URLs work without auth.
