# Unit Economics

## What a Converted Customer Is Worth to Meterline

**Assumptions (stated explicitly):**

- Meterline sells committed-use API capacity at 20% off list price (as specified in the assignment)
- Meterline's margin on committed capacity: 8% net (buying at ~12% off from providers, selling at 20% off to customers — the spread is the margin)
- Average contract size: $3,000/month ACV ($36k/year) — based on the target persona (Series A SaaS, $2k–$15k/month LLM spend, committing ~30–50% of their volume)
- Average contract length: 12 months
- Gross margin per customer: 8% × $3,000/month = $240/month = $2,880/year

**Customer Lifetime Value (LTV):**
- Year 1 gross profit: $2,880
- Assumed 70% renewal rate → average contract length ~3.3 years
- LTV = $2,880 × 3.3 = **~$9,500**

This is a conservative estimate. Customers who commit tend to grow their usage, so the actual LTV is likely higher as their LLM spend scales.

---

## Customer Acquisition Cost (CAC) by Channel

| Channel | Estimated CAC | Basis |
|---|---|---|
| Hacker News / organic | $0 direct cost | Time cost only; ~$500 in founder time per HN post |
| X/Twitter organic | $0 direct cost | ~$200 in founder time per thread |
| Newsletter sponsorship (TLDR AI) | ~$2,000 per send | TLDR AI charges ~$2k for a sponsored mention; if 1 in 200 readers converts to a report and 1 in 50 reports converts to a call, that's 1 customer per send → CAC $2,000 |
| Referral from existing customers | ~$300 | 1 month free on a $3k/month contract = $300 incentive cost |
| Content / SEO | ~$500 amortized | Blog post + distribution time; converts over 3–6 months |

**Blended CAC target:** <$1,500 (well below LTV of $9,500 → LTV:CAC ratio >6x)

---

## Conversion Rates Needed for Profitability

The funnel: **Visitor → Report → Email capture → Call booked → Paying customer**

| Stage | Rate needed | Basis |
|---|---|---|
| Visitor → Report | 25% | Low friction (no login, instant results); 25% is achievable for a tool with a clear value prop |
| Report → Email capture | 30% | Email is asked *after* the user sees their savings; 30% is conservative for users who see >$500/yr savings |
| Email → Call booked | 5% | Only high-savings users (>$1k/mo) are shown the Meterline CTA; 5% of those book a call |
| Call → Paying customer | 30% | Qualified leads (they already know their savings number); 30% close rate is reasonable for a product-led motion |

**End-to-end conversion: Visitor → Customer = 25% × 30% × 5% × 30% = 0.11%**

At 1,000 visitors/month → 1.1 customers/month → 13 customers/year from organic traffic alone.

**Break-even:** At $2,880 gross profit/customer/year and $1,500 blended CAC, each customer pays back in ~6 months. The tool itself costs ~$50/month to run (Supabase free tier, Render $7/month, Gemini API <$10/month at early volumes).

---

## What Would Have to Be True for $1M ARR in 18 Months

**Target:** $1M ARR = ~278 paying customers at $3,000/month ACV (or ~139 at $6,000/month if larger customers)

**The math:**

Month 1–6 (seed phase): 5 customers/month → 30 customers, $90k ARR
Month 7–12 (growth phase): 15 customers/month → 90 more customers, $360k ARR
Month 13–18 (scale phase): 25 customers/month → 150 more customers, $900k ARR
Total at month 18: ~270 customers × $3,600 average ACV = **$972k ARR** (close enough)

**What has to be true:**

1. **The tool drives 5,000+ report generations/month by month 6.** At 0.11% end-to-end conversion, 5,000 reports → 5.5 customers/month. This requires ~20,000 visitors/month — achievable with consistent HN posts, newsletter mentions, and SEO from the blog.

2. **Average contract size grows to $4,500–$6,000/month by month 12.** Early customers are smaller ($2k–$3k/month LLM spend). As the tool surfaces larger workloads and Meterline builds case studies, the average deal size grows. This is the biggest assumption.

3. **Meterline has a sales motion by month 4.** The tool generates qualified leads (people who know their exact savings number), but someone needs to close them. A single sales hire at month 4 (cost: ~$8k/month fully loaded) is justified once the pipeline is generating 10+ calls/month.

4. **Churn stays below 20%/year.** Committed-capacity contracts have natural lock-in (switching costs), but if a provider dramatically cuts prices (as DeepSeek did in early 2025), customers may not renew. Price-change alerts (the bonus feature) are a retention mechanism.

**The single biggest risk:** Provider price cuts. If OpenAI cuts GPT-4o pricing by 50%, the savings TokenTrim shows shrink, and Meterline's committed-capacity discount becomes less compelling. Mitigation: position Meterline on routing intelligence (not just price) and build the price-alert feature to stay relevant when prices move.
