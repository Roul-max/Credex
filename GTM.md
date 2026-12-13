# Go-to-Market

## Exact Target User

**Backend engineer or technical co-founder at a Series A or seed-stage B2B SaaS company (10–100 employees) who owns the LLM integration and gets the AWS/OpenAI bill forwarded to them.**

Not "AI startups" broadly. Specifically: the person who wrote the first LLM integration, picked GPT-4 because it was the obvious choice at the time, and now sees a $2k–$15k/month line item growing 20% month-over-month with no clear owner. They're not a prompt engineer or an ML researcher — they're a product engineer who added LLM calls to an existing product and never had time to revisit the model choice.

## The Moment They Need This Tool

**What just happened:** They got the monthly cloud bill, saw the OpenAI line item crossed a round number ($5k, $10k), and their CTO or CFO asked "can we do something about this?" They have 30 minutes before their next meeting.

**What they search for:** "openai api cost optimization", "gpt-4 cheaper alternative", "llm api pricing comparison 2025", "reduce anthropic api costs"

These are high-intent, low-competition queries. The person searching already knows they have a problem — they just need a tool that does the math for them in under 5 minutes.

## Where They Spend Time Online

- **Hacker News** — Show HN posts, "Ask HN: how do you manage LLM costs?" threads
- **r/LocalLLaMA** and **r/MachineLearning** — cost comparison discussions
- **Latent Space Discord** — #tools-and-infra channel
- **X/Twitter** — following @swyx, @karpathy, @simonw, @benedictevans; searching "llm cost" or "openai bill"
- **The Pragmatic Engineer newsletter** — Gergely's audience is exactly this persona
- **TLDR AI newsletter** — daily digest read by 500k+ engineers
- **Indie Hackers** — founders tracking unit economics

## How to Get the First 100 Users in 30 Days (No Paid Budget)

**Week 1 — Seeding (target: 20 users)**

1. Post "Show HN: TokenTrim — free tool to find out if you're overpaying for LLM APIs" on Hacker News on a Tuesday morning (9am ET). The title is specific and the tool is genuinely free with instant results — no login friction. Target: front page for 4–6 hours, 15–20 signups from HN alone.

2. Post a thread on X: "I built a free tool that tells you exactly how much you're overpaying on your LLM API bill. Paste your workload, get a savings breakdown in 30 seconds. Here's what I found when I ran my own setup through it: [screenshot of results page with real numbers]." Tag @swyx and @simonw. Real numbers in the screenshot are the hook.

**Week 2 — Community (target: +40 users)**

3. Post in Latent Space Discord #tools-and-infra with a 2-sentence description and a link. No pitch — just "built this, might be useful."

4. Post in r/LocalLLaMA: "Comparison: what does it actually cost to run the same workload on GPT-4o vs Gemini Flash vs Llama 3 70B? I built a calculator — here are the numbers for a 50k req/month support bot." Lead with the data, tool is the footnote.

5. DM 10 founders in my network who I know pay for LLM APIs. Ask them to try it and give feedback. Offer to run their workload through it on a call.

**Week 3–4 — Distribution (target: +40 users)**

6. Submit to TLDR AI newsletter's "tools" section (free submission). Their audience is exactly the target persona.

7. Write a short blog post: "We analyzed 50 LLM workloads — here's what we found." Publish on the TokenTrim site and cross-post to dev.to and Hashnode. Use real anonymized data from early users (with permission).

8. Reach out to 3 technical newsletter writers (The Pragmatic Engineer, Bytes.dev, JavaScript Weekly) with a one-paragraph pitch and a free analysis of their hypothetical workload as a demo.

## One Distribution Channel Only Meterline Could Use

**Existing committed-capacity customers as a referral network.** Meterline already has customers who signed committed-use contracts. These customers have engineering teams, and those teams have colleagues at other companies. A "refer a colleague, get 1 month free on your committed contract" program turns every existing customer into a distribution channel. No other tool in this space has a committed-capacity product to offer as the referral incentive — this is structurally unique to Meterline.

## Good Week-1 Numbers

- **300+ unique visitors** to the tool (HN front page typically drives 500–2000 visitors on a good Show HN)
- **80+ reports generated** (>25% conversion from visitor to report — the tool has zero friction)
- **25+ email captures** (>30% of report viewers submit email — the results page shows real savings before asking)
- **3+ high-savings users** (>$1k/mo savings) who click the Meterline CTA
- **1 booked call** with Meterline from the first week
- **NPS proxy:** at least 5 people share their report URL on X or Slack without being asked
