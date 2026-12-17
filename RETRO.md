# Retrospective

## 1. The hardest bug you hit, and how you found it

The hardest bug was in the cost engine's no-double-counting logic. My first implementation computed caching savings on the *current model's* input cost, then applied the downgrade savings separately. The result was that a user on GPT-4o with a 50% cached prefix and a `cheapest_that_works` quality requirement would see caching savings calculated at GPT-4o's $2.50/1M input rate, even though the engine had already recommended switching to Gemini 1.5 Flash-8B at $0.0375/1M (or another cheaper model). The reported total savings were inflated by roughly 60x on the caching line.

I suspected something was wrong when I ran a manual sanity check: a workload spending $1,000/month on GPT-4o with 50% cached prefix and `cheapest_that_works` was showing $950/month in savings — more than 95% — which felt implausible. I added a console.log after each lever step and saw that `savingsCaching` was $480 while `savingsDowngrade` was $490, totalling $970 on a $1,000 base. The caching savings were being computed on the full GPT-4o input price, not on the recommended model's price.

The fix was to restructure the lever chain so that caching is always computed on `afterDowngradeUsd` (the recommended model's cost), not on `baseMonthlyUsd`. This is also the correct business logic: if you're switching models, the caching savings you can actually capture are on the new model's pricing, not the old one's. The no-double-counting test (test 9 in `engine.test.ts`) was written specifically to catch this class of bug — it asserts that `totalSavings === sum of individual lever savings` and that each step is `≤` the previous step.

---

## 2. A decision you reversed during the week

I started with Next.js API routes for the backend logic — it seemed simpler to keep everything in one repo and one deployment. By Day 2, I reversed this and split into a true `frontend/` + `backend/` architecture.

What changed my mind was the spend cap requirement. The assignment says "it must not be possible for a visitor to run up more than $5/day on your LLM key." In Next.js API routes, the daily spend check requires a DB query before every Groq call. If the route is deployed to Vercel Edge Functions, there's no persistent state and the DB query adds latency on every request. If it's deployed as a Node.js serverless function, cold starts mean the rate-limit state isn't shared across instances.

An explicit Express server running on Render or Fly.io has a single process with a predictable request lifecycle. The `getDailyAiSpend()` DB query runs once per intake request, the rate limiter state is in-process (or Redis), and the Supabase service-role key is never in the client bundle by construction. The separation also makes the architecture diagram cleaner and the security model easier to explain in ARCHITECTURE.md.

The cost was two `package.json` files and a slightly more complex local dev setup (two terminals). Worth it.

---

## 3. How your intake prompt evolved

**Early version (v1):**
```
Extract the LLM workload from this description and return JSON with fields: modelId, requestsPerMonth, avgInputTokens, avgOutputTokens, taskType, qualityRequirement, cachedPrefixFraction, batchableFraction.
```

**Input that broke it:**
```
"We use Claude for everything — about 50k API calls a month, mostly customer support"
```

**v1 output:**
```json
{ "modelId": "claude-3-opus-20240229", "requestsPerMonth": 50000, ... }
```

`claude-3-opus-20240229` is not in our model catalog. Zod rejected it with a validation error, and the user saw a fallback message. The model was hallucinating a plausible-sounding but non-existent ID.

**Fix:** I embedded the full list of valid model IDs directly in the prompt with display names and explicit mapping rules: `"If the user says 'Claude' map to anthropic/claude-3-5-sonnet"`. This eliminated hallucinated IDs entirely across all test inputs.

**v2 also added:**
- Token count heuristics (`"short" ≈ 200 tokens, "long" ≈ 1500`) because users never say "500 tokens"
- "JSON only, no markdown" instruction to prevent markdown-fenced output
- `temperature: 0.1` instead of 0 to avoid refusals on ambiguous inputs
- `inferred: true` on all fields to surface AI-estimated values in the UI

The final prompt is ~600 tokens. At Groq pricing for `openai/gpt-oss-120b` ($0.59/1M input, $0.79/1M output), each intake call costs ~$0.00035 — well within the $5/day cap.

---

## 4. How you used AI coding tools

I used Amazon Q Developer (in the IDE) and Groq (`openai/gpt-oss-120b` via the Groq SDK) for the intake feature itself.

**Amazon Q Developer was used for:**
- Scaffolding the Express route boilerplate (intake, report, lead routes)
- Generating the Recharts bar chart component structure
- Writing the Resend email HTML template
- Suggesting the Zod schema structure for `WorkloadInputSchema`

**What I didn't trust it with:**
- The cost engine lever ordering and no-double-counting logic — I wrote this by hand and verified it with unit tests. The engine is the core of the product; getting it wrong would make every recommendation wrong.
- The model tier placements in `MODEL_TIERS.md` — these required reading actual benchmark sources (LMSYS Arena, Artificial Analysis) and making judgment calls. AI tools would have hallucinated plausible-sounding but unverified rankings.
- The pricing data in `models.ts` — every number was manually verified against official provider pricing pages.

**One time it was wrong and I caught it:**
Amazon Q suggested using `z.string().url()` for the `source` field in the model schema. This would have rejected URLs with query parameters or non-standard paths. I caught it when writing the data integrity test — `model.source.match(/^https:\/\//)` passed but `z.string().url()` would have been stricter than needed. I kept the regex check instead.

---

## 5. Self-ratings

- **Discipline: 7/10** — Commits are spread across 6 days with meaningful messages, but Day 5 was heavier than ideal because the markdown files took longer than estimated.

- **Code quality: 8/10** — The cost engine is clean, typed, and testable with explicit lever ordering. The frontend components are readable. The main weakness is that the frontend has no tests — I prioritized the backend engine tests to meet the 8-test minimum and ran out of time for frontend unit tests.

- **Design sense: 7/10** — The results page is clean and the headline numbers are prominent. The lever chart communicates the breakdown clearly. I would have liked more time on mobile polish and micro-interactions.

- **Problem-solving: 8/10** — The no-double-counting bug was found and fixed through systematic debugging (console.log after each lever step) rather than guessing. The prompt iteration was methodical — each version fixed a specific failure mode.

- **Product thinking: 8/10** — The honest low-savings message ("you're already running efficiently") and the Meterline CTA threshold ($1k/mo savings) reflect real product judgment. The customer conversations changed the hero copy from "save money" to "stop wasting time figuring out if you're overpaying." The GTM plan is specific about channels and week-1 metrics.
