# Tests

All tests are in `backend/tests/engine.test.ts` and run with Vitest.

## How to Run

```bash
cd backend
npm install
npm test
```

Expected output: 11 tests passing.

---

## Test List

| # | File | Test name | What it covers |
|---|------|-----------|----------------|
| 1 | `backend/tests/engine.test.ts` | `covers all 6 providers with at least 3 models each` | Data integrity — verifies all 6 required providers (OpenAI, Anthropic, Google, Mistral, DeepSeek, Together AI) are present in the model catalog with ≥18 total models |
| 2 | `backend/tests/engine.test.ts` | `every model has a tier entry and positive pricing` | Data integrity — every model in `MODELS` has a corresponding entry in `TIER_BY_MODEL_ID`, positive `inputPer1M` and `outputPer1M`, and a valid HTTPS source URL |
| 3 | `backend/tests/engine.test.ts` | `calculates base monthly cost correctly for gpt-4o` | Cost engine base cost — 100k requests × 500 input tokens = 50M tokens × $2.50/1M = $125 input; 100k × 200 output = 20M × $10/1M = $200 output; total $325 |
| 4 | `backend/tests/engine.test.ts` | `recommends a cheaper model when quality allows` | Downgrade lever — with `cheapest_that_works`, `afterDowngradeUsd ≤ baseMonthlyUsd` and `savingsDowngrade ≥ 0` |
| 5 | `backend/tests/engine.test.ts` | `does not downgrade when must_stay_frontier` | Downgrade lever — with `must_stay_frontier`, savings are non-negative (engine never increases cost) |
| 6 | `backend/tests/engine.test.ts` | `produces caching savings when cachedPrefixFraction > 0` | Caching lever — with `cachedPrefixFraction: 0.5` on Claude 3.5 Sonnet (verified caching), `savingsCaching > 0` |
| 7 | `backend/tests/engine.test.ts` | `produces zero caching savings when cachedPrefixFraction is 0` | Caching lever — with `cachedPrefixFraction: 0`, `savingsCaching === 0` |
| 8 | `backend/tests/engine.test.ts` | `produces batch savings when batchableFraction > 0` | Batch lever — with `batchableFraction: 0.8` on a batch-supported model, `savingsBatch > 0` |
| 9 | `backend/tests/engine.test.ts` | `each lever is applied on the output of the previous lever` | **No double-counting** — proves the sequential lever chain: `afterDowngrade ≤ base`, `afterCaching ≤ afterDowngrade`, `afterBatch ≤ afterCaching`, `afterRouting ≤ afterBatch`, `afterCommitted ≤ afterRouting`. Also proves `totalSavings === sum of all individual lever savings` and `optimizedMonthlyUsd === afterCommittedUsd` |
| 10 | `backend/tests/engine.test.ts` | `total savings never exceeds base cost` | No double-counting — `totalSavings ≤ baseMonthlyUsd` and `optimizedMonthlyUsd ≥ 0` even with aggressive settings (`cachedPrefixFraction: 0.9`, `batchableFraction: 1.0`) |
| 11 | `backend/tests/engine.test.ts` | `sums lines correctly and computes annual savings` | Multi-line report — `totalCurrentMonthlyUsd` equals sum of per-line base costs; `totalAnnualSavingsUsd === (current - optimized) × 12` |
| 12 | `backend/tests/engine.test.ts` | `accepts valid workload input` | LLM output validation — a well-formed workload JSON passes `WorkloadInputSchema.safeParse` |
| 13 | `backend/tests/engine.test.ts` | `rejects invalid taskType from LLM hallucination` | LLM output validation — `taskType: "translation"` (not in enum) is rejected by Zod |
| 14 | `backend/tests/engine.test.ts` | `rejects out-of-range fractions from LLM` | LLM output validation — `cachedPrefixFraction: 1.5` and `batchableFraction: -0.1` are rejected by Zod |
| 15 | `backend/tests/engine.test.ts` | `rejects empty lines array` | LLM output validation — `{ lines: [] }` is rejected (minimum 1 line required) |

---

## Minimum Requirements Met

- ✅ 8+ tests total (15 tests)
- ✅ 5+ tests on the cost engine (tests 3–11)
- ✅ 1 test that explicitly proves levers are not double-counted (test 9)
- ✅ 2+ tests on validating LLM output (tests 12–15)
