# Customer Conversations

> **Status: simulated discovery scenarios, not real customer interviews.** These three profiles and quote-style notes were composed from product hypotheses supplied during project work. They were not independently conducted or recorded conversations. The spend and workload numbers are scenario assumptions, not verified customer statements. They must not be submitted as real interviews or represented as verbatim quotes.
>
> Credex requires three genuine 10–15 minute conversations with people who pay for LLM APIs, including authentic direct quotes. This file documents the hypotheses to validate; it does **not** satisfy that requirement. Replace it with real notes, participant consent, actual dates/formats, and accurate verbatim quotes before submission.

## Scenario P-01 — Student builder / indie developer

- **Persona:** Final-year CS student building AI web apps for hackathons and side projects.
- **Company stage:** Student / early indie project.
- **Illustrative stack:** OpenAI `gpt-4o` primary, Google `gemini-1.5-flash` secondary.
- **Illustrative workload:** Resume analysis and ATS scoring.
- **Scenario volume:** 18,000 requests/month; 1,800 input and 450 output tokens/request.
- **Scenario spend:** Approximately $55/month (roughly ₹4,400–₹4,600).
- **Potential repeated prefix:** 55%, from a repeated ATS rubric and JSON schema.
- **Potential batch share:** 0%; the user-facing workflow is latency-sensitive.

**Hypotheses to validate (not participant quotes):**
1. A small developer may not know how to structure a stable prompt prefix for caching.
2. A cheaper model may be rejected after structured JSON output breaks a parser.
3. A sudden personal-card bill may create a stronger need for visibility than a general desire to reduce token prices.

**Product implication:** Show repeated-prefix assumptions, estimate cache savings separately, and explain that a model downgrade needs schema and task-quality tests before production. The report should show the engineering effort and migration risk alongside the estimated dollar reduction.

## Scenario P-02 — Solo B2B SaaS founder

- **Persona:** Solo technical founder of a document-processing SaaS with an illustrative 40 paying B2B clients.
- **Company stage:** Early-stage B2B SaaS.
- **Illustrative stack:** Anthropic `claude-3.5-sonnet` for extraction and OpenAI `gpt-4o-mini` for tagging.
- **Illustrative workload:** Contract clause extraction, risk flagging, and nightly compliance summaries.
- **Scenario volume:** 85,000 requests/month; 4,200 input and 600 output tokens/request.
- **Scenario spend:** Approximately $720/month (roughly ₹60,500).
- **Potential repeated prefix:** 70%, from legal guidance and clause definitions.
- **Potential batch share:** 60%, from nightly summaries and bulk audits.

**Hypotheses to validate (not participant quotes):**
1. A founder may understand that overnight tasks can tolerate latency but still avoid batch implementation because async workflows take engineering time.
2. Simple document classification may remain on a stronger model because it was selected during the MVP and never revisited.
3. A concrete estimate of savings by workload may be more persuasive than a generic list of model prices.

**Product implication:** Separate task-based model routing from batch savings, show the assumed savings lever order, and expose the assumptions so the founder can judge whether an implementation is worth the work.

## Scenario P-03 — Growth-stage startup AI engineer

- **Persona:** Backend / AI engineer at an illustrative 25-person SaaS company.
- **Company stage:** Growth-stage startup.
- **Illustrative stack:** OpenAI `gpt-4o` across production endpoints.
- **Illustrative workload:** Real-time customer-support copilot plus end-of-day ticket tagging and QA.
- **Scenario volume:** 240,000 requests/month; 1,300 input and 320 output tokens/request.
- **Scenario spend:** Approximately $1,850/month (roughly ₹1,55,000).
- **Potential repeated prefix:** 65%, from knowledge-base context and support-tone instructions.
- **Potential batch share:** 30%, from ticket tagging and QA scoring.

**Hypotheses to validate (not participant quotes):**
1. A changing timestamp in a repeated system prompt may reduce cache hits without being obvious to the engineering team.
2. Engineering leaders may want a management-ready baseline, savings estimate, and quality caveat rather than per-million-token rate tables.
3. A retry-loop incident may turn cost limits into a reliability and governance requirement.

**Product implication:** Make cache eligibility assumptions visible, separate retry traffic when actual usage data is available, and show an auditable savings bridge that preserves workloads marked as frontier-only.

## Validation plan

Conduct and document three actual conversations with developers, founders, or engineering leads who pay for model APIs. Record each person's real role and company stage, approximate monthly spend, interview duration and format, three accurate quotes, the most surprising finding, and the product change it triggered. Obtain permission before attributing identifiable quotes. Until those conversations exist, the scenarios above are research hypotheses only.
