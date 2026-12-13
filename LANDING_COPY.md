# Landing Copy

## Hero Headline (10 words or fewer)

**Stop guessing. See exactly what your LLM bill should be.**

*(9 words)*

## Subheadline (25 words or fewer)

**Free, instant cost breakdown across 6 providers. Find out which model switches, caching, and batch pricing would cut your bill — in 30 seconds.**

*(25 words)*

## Primary CTA Copy

**Calculate my savings →**

*(Secondary CTA on results page for high-savings users: "Book a call with Meterline")*

---

## Social Proof Block

> *Note: The quotes below are mocked for the landing page. They are labeled as such and will be replaced with real testimonials after launch.*

---

**[MOCKED]**

> "I knew I was probably overpaying but I never had the number. TokenTrim showed me I could save $1,400/month by switching our nightly batch jobs to the Batch API. Took 20 minutes to implement."
>
> — **Arjun S.**, Backend Engineer, HR tech startup

---

**[MOCKED]**

> "The per-task quality tiers are what sold me. It didn't just say 'use a cheaper model' — it told me which tasks were safe to downgrade and cited the benchmark source."
>
> — **Priya M.**, CTO, legal tech startup

---

**[MOCKED]**

> "I was spending 2 hours a month maintaining a cost spreadsheet. Now I just get an email when prices change."
>
> — **Rahul D.**, Engineering Lead, edtech Series B

---

**Trust signals (not mocked):**
- Prices sourced from official provider docs, checked weekly
- No login required
- Your workload data is never sold or shared
- Open source cost engine — [view on GitHub]

---

## FAQ

**1. Is my data stored?**

Your workload inputs (model names, token counts, request volumes) are stored to generate your shareable report URL. Your email address is stored only if you choose to submit it for the report email. We never store prompt content — we only ask for token counts, not the actual text of your prompts. We do not sell or share your data. See our privacy policy for details.

**2. How accurate is this?**

The cost calculations are deterministic arithmetic based on published per-token prices from official provider pricing pages (linked in every report). We check prices weekly and display the date each price was last verified. The model quality tier recommendations are based on public benchmarks (LMSYS Chatbot Arena, Artificial Analysis Intelligence Index) with source links. We are conservative: if a provider's caching pricing is not publicly documented with a specific multiplier, we exclude it from the savings calculation rather than estimate it.

**3. Do I need to create an account?**

No. You get your full results instantly with no login. Email is only asked for after you've seen your results, if you want a copy sent to your inbox.

**4. What if my model isn't listed?**

We currently support 18 models across 6 providers (OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Llama via Together AI). If your model isn't listed, pick the closest equivalent — the results will still give you a directionally accurate savings estimate. We add new models as providers release them.

**5. How is this different from just reading the pricing pages myself?**

The pricing pages tell you the per-token cost. TokenTrim tells you the *total monthly cost* for your specific workload, the *savings from each lever* (downgrade, caching, batch, routing, committed capacity) applied in the correct order without double-counting, and the *top 3 model alternatives* for each task type with quality tier citations. It also handles the math for prompt caching (which requires knowing your cached prefix fraction and the provider's write/read multipliers) and batch pricing (which requires knowing your batchable fraction). Most engineers can do this math — they just don't have time to.
