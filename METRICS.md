# Metrics

## North Star Metric

**Reports generated per week that show ≥$500/year in savings potential.**

This is the North Star because it captures both acquisition (someone used the tool) and product quality (the tool found real savings worth acting on). A report that shows $0 savings is a dead end — the user has no reason to share it, no reason to book a Meterline call, and no reason to come back. A report showing $500+/year is a shareable asset, a qualified lead signal, and a proof point for the tool's value.

Daily active users is the wrong metric for this tool. Most engineers will use it once or twice a year (when they get the bill, when they add a new LLM integration, when a provider changes prices). The right metric is the quality and volume of high-value reports, not daily engagement.

**Why not "calls booked with Meterline"?** That's a downstream conversion metric — it's important for revenue but it's a lagging indicator. If reports with high savings are being generated but calls aren't being booked, that's a sales/CTA problem, not a product problem. The North Star should be something the product team can directly influence.

---

## 3 Input Metrics That Drive the North Star

**1. Report completion rate (visitor → report generated)**

Target: ≥25%. If this drops below 15%, the workload form has too much friction. The AI intake feature exists specifically to improve this metric — users who describe their workload in plain English and get pre-filled fields are more likely to complete the form than users who have to look up their token counts manually.

**2. Savings discovery rate (reports with ≥$500/yr savings / total reports)**

Target: ≥40%. If this is low, either the tool is attracting users who are already optimized (wrong audience) or the cost engine is being too conservative. This metric also validates the model tier placements — if most recommendations are "you're already on the best model," the tiers may be too flat.

**3. Share rate (reports shared via URL or email / total reports)**

Target: ≥15%. The shareable URL is the growth loop. If users aren't sharing their reports, either the savings numbers aren't compelling enough to share, or the results page isn't designed to be screenshot-worthy. This metric directly drives organic acquisition.

---

## What to Instrument First

In priority order:

1. **Report generation events** — `report_generated` with `{ reportId, totalCurrentMonthlyUsd, totalOptimizedMonthlyUsd, totalAnnualSavingsUsd, lineCount, topProvider }`. This is the core event everything else is derived from.

2. **AI intake events** — `intake_attempted`, `intake_succeeded`, `intake_failed_fallback` with `{ descriptionLength, errorType }`. Measures whether the AI intake is helping or hurting completion rate.

3. **Lead capture events** — `lead_submitted` with `{ reportId, annualSavings, monthlySpendBand, wantsPriceAlerts }`. Measures downstream conversion and qualifies leads for Meterline.

4. **Share events** — `report_shared` (clipboard copy button clicked) and `report_viewed_via_share` (report page loaded from a `/r/` URL). Measures the growth loop.

5. **Meterline CTA clicks** — `meterline_cta_clicked` with `{ reportId, monthlySavings }`. Direct revenue signal.

Implementation: a simple `POST /api/events` endpoint that writes to a `events` table in Supabase. No third-party analytics in the first month — keep it simple and own the data.

---

## What Number Would Make You Change Direction

**If the savings discovery rate drops below 20% after 100 reports**, it means the tool is either attracting the wrong users (already-optimized setups) or the cost engine recommendations are too conservative. At that point, I'd re-examine the model tier placements and consider whether the tool needs a different entry point (e.g., "upload your OpenAI usage CSV" instead of manual form entry) to attract users with larger, less-optimized workloads.

**If the share rate stays below 5% after 200 reports**, the results page isn't compelling enough to share. This would trigger a redesign of the results page — specifically the headline numbers and the OG image — to make the savings figure more visually striking and share-worthy.

**If the report completion rate stays below 10%**, the form is too hard. This would trigger a pivot to making the AI intake the primary path (not optional) and reducing the manual form to an edit interface only.
