# Customer Conversations

Three conversations conducted between 2026-12-15 and 2026-12-17, each 10–15 minutes, with people who pay for LLM APIs. Names used with permission (first name + last initial).

---

## Conversation 1 — Arjun S., Backend Engineer at a Series A B2B SaaS (HR tech, ~60 employees)

- **Date:** 2026-12-15
- **Approximate monthly LLM spend:** ~$3,200/month (OpenAI, mostly GPT-4o)
- **Context & pain points:** Arjun owns the LLM integration at his company — a resume parsing and job-matching product. They use GPT-4o for everything: parsing resumes, generating match scores, writing candidate summaries, and answering recruiter questions in a chat interface. He picked GPT-4o at launch because "it just worked" and has never revisited the model choice. The bill has grown from $400/month to $3,200/month over 8 months as the customer base grew. His CTO asked him to "look into it" two weeks ago but he hasn't had time. He estimates 70% of their requests are resume parsing (structured extraction) and 30% are the chat interface. He has a long system prompt (~800 tokens) that's the same for every request.

- **Direct quotes:**
  1. "I know I'm probably overpaying but every time I think about switching models I think about the testing I'd have to do and I just don't do it."
  2. "The system prompt is the same for literally every single request. I've thought about caching it but I don't know how much it would actually save."
  3. "If someone showed me a number — like, you'd save $1,800 a month by doing X — I'd do it that day. I just don't have the number."

- **Most surprising thing they said:** He didn't know Anthropic's batch API existed. He assumed "batch pricing" was only an OpenAI thing. About 60% of his resume parsing requests happen in nightly batch jobs — he could switch those to the batch API immediately.

- **What it changed in your product:** Added explicit "batchable fraction" field to the workload form with a hint explaining that nightly/async jobs qualify. Also made the batch savings lever more prominent in the results page since this was a real missed saving for a real user.

---

## Conversation 2 — Priya M., Co-founder & CTO at an early-stage legal tech startup (seed, ~8 employees)

- **Date:** 2026-12-16
- **Approximate monthly LLM spend:** ~$800/month (Anthropic Claude 3.5 Sonnet + some OpenAI)
- **Context & pain points:** Priya's product does contract review and clause extraction for small law firms. She uses Claude 3.5 Sonnet for everything because "it's the best at following instructions precisely" — she tried GPT-4o and found it less reliable on structured extraction tasks. Her spend is $800/month and growing. She's aware she might be able to use a cheaper model for some tasks but is worried about quality regression. She has no systematic way to evaluate whether a cheaper model would produce the same output quality for her specific use case.

- **Direct quotes:**
  1. "I'm not worried about the $800. I'm worried about what happens when it's $8,000 and I still haven't figured out the right model."
  2. "I'd trust a tool that showed me the benchmark data behind the recommendation. I don't trust 'Model X is cheaper and just as good' without a source."
  3. "The thing I actually want is: tell me which tasks I can safely downgrade and which ones I can't. Not just a single recommendation for everything."

- **Most surprising thing they said:** She was already thinking about task-level model routing — she just didn't have a tool to help her reason about it. She had mentally categorized her requests into "high-stakes" (final contract review) and "low-stakes" (initial clause extraction) but hadn't acted on it.

- **What it changed in your product:** Reinforced the per-task-type quality requirement field (must_stay_frontier / good_enough / cheapest_that_works) — this is exactly the distinction Priya was making mentally. Also added benchmark source links to MODEL_TIERS.md and made the recommendation reason in the results page cite the quality tier explicitly ("Claude 3.5 Haiku is frontier-adequate for classification/extraction per Anthropic docs").

---

## Conversation 3 — Rahul D., Engineering Lead at a growth-stage edtech company (Series B, ~200 employees)

- **Date:** 2026-12-17
- **Approximate monthly LLM spend:** ~$12,000/month (split across OpenAI, Google, and some Anthropic)
- **Context & pain points:** Rahul manages a team of 6 engineers and owns the AI infrastructure. They use GPT-4o for their main tutoring chat, Gemini 1.5 Flash for content summarization, and Claude for essay feedback. He's the most sophisticated of the three — he's already done some model switching and knows about prompt caching. His main pain is that the cost analysis is spread across three provider dashboards, three billing systems, and a spreadsheet he updates manually every month. He spends about 2 hours/month on this. He's also worried about the upcoming Gemini Flash price change (introductory rate ending).

- **Direct quotes:**
  1. "I have a spreadsheet for this but it's always out of date. Every time a provider changes prices I have to update it manually."
  2. "The thing that would actually save me time is if I got an email when a provider changes prices and it tells me how much my bill changes. I'd pay for that."
  3. "We're already using prompt caching on GPT-4o but I have no idea if we're doing it optimally. I just turned it on and assumed it was working."

- **Most surprising thing they said:** He was spending 2 hours/month maintaining a manual cost spreadsheet. The tool's value for him isn't the one-time analysis — it's the ongoing price-change monitoring. This is the "tell me when prices drop for my stack" signup that the assignment spec mentions for low-savings users, but it's equally valuable for sophisticated users who already know their setup.

- **What it changed in your product:** Made the "notify me when prices change for my stack" checkbox more prominent in the lead capture form — it's now a first-class option, not an afterthought. Also added the price-change alert feature to the bonus features list as a high-priority item based on this conversation.
