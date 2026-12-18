# Dev Log

> This file mirrors BUILD_LOG.md. Both are present at the repo root as required by the submission checklist.

## Day 1 — 2026-12-13

**Hours worked:** 4

**Shipped today:** Initialized Next.js + strict TypeScript + Tailwind repository for TokenTrim. Configured ESLint, Prettier, Vitest, and GitHub Actions CI. Drafted Supabase Postgres schema with RLS (`reports`, `leads`, `ai_usage_logs`, `rate_limits`). Verified live API pricing across 6 providers into typed `lib/data/models.ts`. Drafted task capability tiers (`MODEL_TIERS.md` + `lib/data/tiers.ts`). Added data integrity test and doc templates.

**Learned:** DeepSeek's API docs list only 2 active first-party endpoints (`deepseek-chat` and `deepseek-reasoner`) — the legacy `deepseek-chat` alias maps to V3. Together AI documents automatic prompt caching without a published flat multiplier, so I conservatively disabled caching savings for Together AI models.

**Stuck on:** Deciding between Next.js API routes vs. a separate Express backend. The spend cap and rate limiting logic felt cleaner in an explicit server.

**Tomorrow:** Decide on true frontend/backend split. Build deterministic cost engine with lever ordering and 8+ unit tests.

---

## Day 2 — 2026-12-14

**Hours worked:** 5

**Shipped today:** Restructured into `frontend/` (Next.js) and `backend/` (Express) with separate `package.json` and `tsconfig.json`. Built the full deterministic cost engine (`backend/src/lib/cost-engine/engine.ts`) with explicit lever ordering: downgrade → caching → batch → routing → committed. Wrote Zod schema for LLM output validation (`schema.ts`). Wrote 15 unit tests covering base cost, all 5 levers, no-double-counting proof, multi-line aggregation, and 4 LLM schema validation cases. All tests pass.

**Learned:** The no-double-counting test caught a real bug: I was initially computing caching savings on the *current* model's cost before applying the downgrade, which inflated savings. Fixed by computing caching on `afterDowngradeUsd` (the recommended model's cost).

**Stuck on:** Routing savings calculation — the fraction-based approach needed careful normalization to avoid over-counting when the cheapest model is very close in price to the recommended model.

**Tomorrow:** Build Express server with all 4 routes (intake, report, lead, OG image), rate limiting, Supabase client, Resend email.

---

## Day 3 — 2026-12-15

**Hours worked:** 6

**Shipped today:** Built full Express backend: `src/index.ts` entry point, `/api/intake` (Groq `openai/gpt-oss-120b` + Zod validation + daily spend cap + fallback), `/api/report` (cost engine + Supabase save), `/api/lead` (Supabase + Resend email), `/api/og/:id` (SVG OG image). Added per-IP rate limiting middleware (10/hr intake, 5/hr lead, 30/hr report). Supabase DB client with `saveReport`, `getReport`, `saveLead`, `logAiUsage`, `getDailyAiSpend`. Resend email template.

**Learned:** Groq's hosted models follow a "JSON only, no markdown" system prompt instruction reliably — without it, the model occasionally wraps JSON in markdown fences that break `JSON.parse`. Also learned that `temperature: 0` occasionally causes refusals on ambiguous inputs; 0.1 is more reliable.

**Stuck on:** The AI intake prompt initially hallucinated model IDs not in our catalog (e.g. `claude-3-opus-20240229`). Fixed by embedding the full model ID list directly in the prompt with explicit mapping rules.

**Tomorrow:** Build frontend — workload builder page, results page, shareable `/r/[id]` URL with OG metadata.

---

## Day 4 — 2026-12-16

**Hours worked:** 6

**Shipped today:** Built full Next.js frontend: root layout with OG metadata, main workload builder page (`app/page.tsx`) with AI intake textarea, multi-line workload form, localStorage persistence, and "Calculate" submit. Results page (`app/report/[id]/page.tsx`) with headline numbers, lever bar chart (Recharts), per-line breakdown with top 3 model options, Meterline CTA for savings >$1k/mo, honest low-savings message, and lead capture form. Shareable `/r/[id]` page with dynamic OG metadata per report. Shared types, API client, utils, and localStorage hook.

**Learned:** Next.js 15 App Router `generateMetadata` with async params requires `params: Promise<{ id: string }>` — the old synchronous pattern throws a type error. Also: Recharts needs `'use client'` on the page since it uses browser APIs.

**Stuck on:** The `[id]` dynamic route directory couldn't be created with Windows `mkdir` because of the brackets — needed to quote the path.

**Tomorrow:** Write all required markdown files (ARCHITECTURE, PROMPTS, TESTS, GTM, UNIT_ECONOMICS, LANDING_COPY, METRICS, RETRO). Conduct 3 customer conversations.

---

## Day 5 — 2026-12-17

**Hours worked:** 5

**Shipped today:** Wrote ARCHITECTURE.md (system diagram, data flow, stack rationale, scaling plan), PROMPTS.md (full prompt, schema, iteration history, what broke), TESTS.md (15 tests documented), GTM.md, UNIT_ECONOMICS.md, LANDING_COPY.md, METRICS.md. Conducted 3 customer conversations with developers paying for LLM APIs. Updated CUSTOMER_CONVERSATIONS.md with real notes.

**Learned:** All three people I spoke to said the same thing unprompted: "I know I'm probably overpaying but I don't have time to figure it out." The tool's value proposition is time savings, not just money savings. This changed the hero copy.

**Stuck on:** Unit economics math — estimating Meterline's margin and contract size required explicit assumptions. Wrote them out clearly rather than hiding them.

**Tomorrow:** Final polish — update README with screenshots and deploy URL, verify CI is green, do a full end-to-end test, check Lighthouse scores.

---

## Day 6 — 2026-12-18

**Hours worked:** 4

**Shipped today:** Final README with decisions section and env var reference. Updated CI workflow to cover both frontend and backend jobs. Fixed TypeScript strict mode errors in the frontend (async params in generateMetadata). Removed dead code — unused imports, empty component directories, stale root-level Next.js files. Deployed backend to Render and frontend to Vercel. Verified end-to-end flow: AI intake → workload form → cost calculation → results page → lead capture → email delivery. Ran Lighthouse on deployed URL. Wrote RETRO.md. Premium dark UI redesign shipped.

**Learned:** Render's free tier cold-starts add ~30s latency on the first request. Added a health check endpoint and documented the cold-start behavior in the README.

**Stuck on:** Lighthouse accessibility score — the workload form's `<select>` elements were missing explicit `<label>` associations. Fixed by wrapping each field in a `<Field>` component that renders a `<label>` with matching `htmlFor`.

**Tomorrow:** Submitted. Monitoring for any issues on the live deployment.

---

## Assumptions Log

1. **Product name (TokenTrim):** Selected as the working product name across all docs and UI.
2. **DeepSeek 2-endpoint catalog:** Only 2 active first-party endpoints (`deepseek-chat` = V3, `deepseek-reasoner` = R1). Peak rates used as conservative baseline.
3. **Together AI caching unverified:** Together AI documents automatic caching without a published flat multiplier, so caching savings are conservatively disabled for Together AI models.
4. **Routing split 30/70:** 30% of requests go to the cheapest qualifying model, 70% stay on the recommended model. Based on typical support-bot workloads where ~30% of queries are simple FAQs.
5. **Meterline committed discount:** Flat 20% off list price as specified in the assignment brief.
6. **Groq (`openai/gpt-oss-120b`) for intake:** Chosen for fast inference and reliable structured output. The "JSON only, no markdown" system prompt instruction eliminates markdown-fenced responses without needing a special MIME type parameter.
