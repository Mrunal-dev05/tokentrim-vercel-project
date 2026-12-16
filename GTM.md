# Go-to-Market Plan

> This is a proposed plan for the fictional Meterline business in the assignment. The numbers are hypotheses, not observed acquisition results.

## Target user and trigger moment

The first target is a **VP of Engineering or engineering manager at a Series A–C B2B SaaS company** that has already shipped one or more LLM-powered features and is spending roughly $5,000–$50,000 per month across model APIs. The person is accountable for infrastructure spend but does not have a dedicated model-cost optimization owner.

The moment of need is usually a surprise: the monthly cloud/API bill rises, a new AI feature moves from pilot to production, or finance asks why token spend grew faster than customer usage. The user then wants to know whether every request really needs the current model, which tasks can use a smaller model, and whether prompt caching or batch processing can reduce spend without creating a quality incident.

## Where these users spend time

The initial research and outreach list would focus on Hacker News, the MLOps Community, r/LLMDevs, r/LocalLLaMA, LangChain and LlamaIndex developer communities, and the Latent Space newsletter/community. These are proposed places to learn the language engineers use around inference cost, routing, evaluation, and production operations; they are not claimed as confirmed customer channels.

## First 100 users in 30 days, with no paid budget

Use one focused acquisition motion: founder-led, highly specific outreach to engineering leaders who publicly discuss shipping LLM features. Build a list of 150 relevant companies from public engineering posts, launch notes, job descriptions, and community discussions. Send a short message that asks whether they have reviewed model spend in the last 60 days and offers a no-login workload audit. Do not ask them to share credentials, prompts, or confidential invoices. Invite willing users to enter approximate request volume and token lengths, then review the generated assumptions before trusting the report.

Target 100 completed reports rather than 100 email signups. A plausible 30-day funnel hypothesis is 150 personalized contacts, 35 replies, 20 people trying the calculator, and 100 completed reports only if each respondent shares it internally or the report is reused by multiple workloads. That is an aggressive target; track actual conversion weekly and revise the plan rather than presenting it as achieved.

## One Meterline-only distribution channel

Meterline could place a “Run a cost audit” entry point inside its own API routing gateway dashboard, where existing customers already see usage and have authorization to inspect their workloads. A standalone calculator cannot distribute itself through an installed gateway in the same way. This is a proposed channel, not an implemented integration.

## Week-one signals

A useful first week would produce 30 completed reports, at least 8 reports with a stated monthly spend above $5,000, 5 qualified follow-up conversations, and 2 requests for a deeper technical review. A report is not a qualified lead simply because an email was typed into a form. Confirm the person's role, approximate spend, and intent before handing the opportunity to sales.

## Trust before conversion

Show assumptions, pricing-source dates, and uncertainty next to the estimate. Never promise savings when the input data is incomplete or the workload is already efficient. The current prototype still needs an up-to-date model catalogue, server-side budget protection, real lead storage, and actual email delivery before it is suitable for a public acquisition campaign.
