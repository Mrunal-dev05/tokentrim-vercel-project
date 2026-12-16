# Go-to-Market Plan

> Proposed plan for the fictional Meterline business. Numbers are hypotheses, not observed acquisition results.

## Target user and trigger moment

The first target is a **VP of Engineering or engineering manager at a Series A–C B2B SaaS company** that has shipped LLM-powered features and spends roughly $5,000–$50,000 per month across model APIs. The person owns infrastructure spend but has no dedicated model-cost optimization owner. A staff engineer who owns the LLM gateway may be the internal champion.

The trigger is usually a surprise: the monthly API bill rises, a new AI feature moves from pilot to production, or finance asks why token spend grew faster than customer usage. The user wants to know whether every request needs its current model, which tasks can use a smaller model, and whether caching or batch processing can reduce spend without creating a quality incident. Likely searches include “reduce OpenAI API cost”, “LLM model routing”, and “prompt caching savings”.

## Where these users spend time

The initial research list would focus on Hacker News, the MLOps Community, r/LLMDevs, r/LocalLLaMA, LangChain and LlamaIndex developer communities, and the Latent Space newsletter/community. Engineering leaders also publish architecture notes and cost retrospectives on company blogs and LinkedIn. These are proposed channels for learning the language engineers use around inference cost and evaluation, not confirmed sources of customers.

## First 100 users in 30 days, with no paid budget

Use one focused acquisition motion: founder-led outreach to engineering leaders who publicly discuss shipping LLM features. Build a list of 150 relevant companies from engineering posts, launch notes, job descriptions, and public community discussions. Prioritize teams with a live AI feature, multiple providers, and hiring for platform or ML infrastructure roles. Send a short message asking whether they reviewed model spend in the last 60 days and offer a no-login workload audit. Do not ask for credentials, prompts, or confidential invoices. Invite users to enter approximate request volume and token lengths, then review inferred assumptions before trusting the result.

Target 100 completed audits, not 100 email signups. This is ambitious: the calculator needs initial users to share reports internally, and outreach targeting must be refined quickly. Track contact, reply, audit start, completion, and qualified follow-up. Stop sending message variants that produce low-quality replies, and use objections to improve the explanation rather than increasing volume blindly.

## One Meterline-only distribution channel

Meterline could add a “Run a cost audit” entry point inside its own API routing gateway dashboard, where customers already see usage and are authorized to inspect workloads. A standalone calculator cannot distribute itself through an installed gateway in the same way. This is a proposed channel, not an implemented integration.

## Week-one signals

A useful first week would produce 30 completed reports, at least 8 with stated monthly spend above $5,000, 5 qualified follow-up conversations, and 2 requests for deeper technical review. These are targets, not results. A report is not a qualified lead merely because someone typed an email. Confirm role, approximate spend, and intent before routing the opportunity to sales.

## Trust and qualification

Show assumptions, pricing-source dates, and uncertainty beside estimates. Explain that model tiers remain heuristics until backed by reproducible benchmarks or task-specific evaluation. Never promise savings when inputs are incomplete or a workload is already efficient. Ask only for contact information needed for a requested follow-up, and make retention expectations clear.

The prototype still needs refreshed model data, server-side budget protection, real lead storage, transactional email, and a privacy-reviewed report service before public acquisition. The first month should validate whether the target user trusts the report enough to discuss a real workload, not merely whether people open the landing page.
