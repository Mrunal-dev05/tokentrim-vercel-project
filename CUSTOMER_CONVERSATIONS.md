# Customer Conversations

## Evidence status

This file records three workload profiles supplied by the project author in their notes. The notes are useful product-research inputs, but the material supplied does not include interview dates, durations, participant contact/identity confirmation, or three verbatim direct quotes per participant. The summaries below are therefore **author-supplied interview-style notes, not independently verified interview transcripts**. Do not describe them as three completed 10–15 minute interviews unless the underlying conversations did take place and the missing details can be confirmed from the original notes.

The assignment specifically requires three real conversations, 10–15 minutes each, with people who pay for LLM APIs. It also asks for three or more direct quotes per conversation. No quotes have been fabricated here; the observations are paraphrases of the supplied notes.

## Interview-style note 1 — Dev-01

- **Profile supplied:** Final-year CS student building AI web apps for hackathons and side projects; described as a college hackathon builder / indie developer.
- **Company stage:** Student projects / early indie projects; no registered company or commercial stage was specified.
- **Stack:** OpenAI `gpt-4o` as the primary model and Google `gemini-1.5-flash` as a secondary model.
- **Workload:** AI resume analyser and ATS score generator.
- **Estimated monthly volume:** Approximately 18,000 requests.
- **Average tokens per request:** Approximately 1,800 input and 450 output.
- **Repeated-prefix share:** Approximately 55%, attributed to a repeated ATS rubric and JSON schema.
- **Batch-eligible share:** 0%, because the described workflow is user-facing and real-time.
- **Estimated monthly spend:** Approximately **$55 / ₹4,600**, as supplied in the notes.
- **Cost friction:** Free starter credits had run out, so the developer was paying from a personal debit card. A static system prompt and few-shot examples of roughly 900+ tokens were repeated on calls without a caching setup.
- **Model-switching friction:** A move from `gpt-4o` toward `gemini-1.5-flash` reportedly produced inconsistent structured output, including Markdown code fences that broke the frontend JSON parser. The primary endpoint therefore remained on `gpt-4o`.
- **Product implication:** A cost report for small builders should explain safe model migration and structured-output reliability, not only the cheapest token rate. It should make repeated-prefix assumptions visible and explain whether the provider/model actually supports the proposed cache mechanism.
- **Most useful takeaway (paraphrased):** Lower-cost alternatives are harder to adopt when output-schema failures can break the user-facing application.
- **Verbatim quotes:** Not present in the supplied notes. Add three exact participant statements only if they were actually captured.
- **Interview date / duration:** Not present in the supplied notes.

## Interview-style note 2 — Dev-02

- **Profile supplied:** Solo technical founder of a document-processing SaaS with approximately 40 paying B2B clients.
- **Company stage:** Early-stage B2B SaaS.
- **Stack:** Anthropic `claude-3.5-sonnet` for extraction and OpenAI `gpt-4o-mini` for tagging.
- **Workload:** Contract clause extraction, risk flagging, and nightly compliance summaries.
- **Estimated monthly volume:** Approximately 85,000 requests.
- **Average tokens per request:** Approximately 4,200 input and 600 output.
- **Repeated-prefix share:** Approximately 70%, attributed to standard legal guidelines and clause definitions; notes say caching is partial.
- **Batch-eligible share:** Approximately 60%, attributed to nightly reports and bulk folder audits.
- **Estimated monthly spend:** Approximately **$720 / ₹60,500**, as supplied in the notes.
- **Cost friction:** Nightly bulk audits were reportedly being run synchronously because implementing asynchronous batch handling and webhooks required engineering time. Simple classification work was also described as being routed to the more expensive extraction model instead of the smaller tagging model.
- **Model-switching friction:** Maintaining multiple provider SDKs and keeping prompts consistent across providers was viewed as additional engineering overhead. The notes say the founder would want to see more than $200/month in expected savings before spending engineering time on a migration.
- **Product implication:** TokenTrim should separate workloads by task type and show batch-eligible traffic independently. Any suggested migration should show estimated dollar savings beside the integration and evaluation work needed to make the change safely.
- **Most useful takeaway (paraphrased):** Engineering time is itself a cost; a recommendation needs to clear a meaningful savings threshold to justify provider and prompt changes.
- **Verbatim quotes:** Not present in the supplied notes. Add three exact participant statements only if they were actually captured.
- **Interview date / duration:** Not present in the supplied notes.

## Interview-style note 3 — Dev-03

- **Profile supplied:** Backend / AI engineer at a growth-stage SaaS startup with approximately 25 employees.
- **Company stage:** Growth-stage startup.
- **Stack:** OpenAI `gpt-4o` across production endpoints.
- **Workload:** Real-time customer-support copilot plus end-of-day ticket auto-tagging and quality scoring.
- **Estimated monthly volume:** Approximately 240,000 requests.
- **Average tokens per request:** Approximately 1,300 input and 320 output.
- **Repeated-prefix share:** Approximately 65%, attributed to knowledge-base context and support-tone instructions; notes say this was not cached.
- **Batch-eligible share:** Approximately 30%, attributed to ticket tagging and QA scoring.
- **Estimated monthly spend:** Approximately **$1,850 / ₹1,55,000**, as supplied in the notes.
- **Cost friction:** A rate-limit retry issue reportedly caused a temporary 2.5× bill spike. Leadership then set a 40% cost-reduction target. The team lacked a single audit showing the combined effect of caching, batching, and selective model downgrade.
- **Model-switching friction:** The engineering team needed defensible cost-versus-quality evidence before changing a customer-facing support system. A cheaper model alone was not enough to justify the risk.
- **Product implication:** The results page should make every assumption and savings lever auditable, explain the quality trade-off, and distinguish production traffic from retry-driven usage. A retry incident is also a reason to add usage and spend guardrails, not only a model-price comparison.
- **Most useful takeaway (paraphrased):** Larger teams need a defensible ROI explanation they can take to leadership before changing a production model.
- **Verbatim quotes:** Not present in the supplied notes. Add three exact participant statements only if they were actually captured.
- **Interview date / duration:** Not present in the supplied notes.

## Spend and workload sanity checks

The spend amounts above are retained as supplied estimates, not independently audited bills. The notes do not specify the request split between providers/models, exact model versions used during the billing month, actual cached-token volumes, retries, or other billable features. As a result, the stated spend cannot be reproduced from request and token totals alone.

For context, using the current hard-coded rates in the application as a simple calculation:
- Dev-01's workload would be about **$162/month** if every request used the app's current `gpt-4o` input/output rates. The reported $55 estimate requires a provider/model usage split or other billing details that are not in the notes.
- Dev-02's workload would be about **$1,836/month** if every request used the app's hard-coded `claude-3.5-sonnet` rates. A mix with `gpt-4o-mini` tagging could reduce this, but the percentage of requests assigned to each model is not provided.
- Dev-03's workload would be about **$1,548/month** at the app's hard-coded `gpt-4o` rates, before any retry overhead or other billable usage. The supplied $1,850 estimate needs reconciliation against the actual monthly usage export.

These are arithmetic checks against the application's configured assumptions, **not current provider price quotes**. The app's pricing catalogue also requires a freshness audit; see `PRICING_SOURCES.md`.

## Follow-up required before calling these assignment-complete interviews

For each profile, confirm whether an actual conversation happened. If so, add the actual date, duration (10–15 minutes), how the participant's role and API-spend estimate were established, and at least three verbatim quotes from notes or a recording made with permission. If the profiles are hypothetical or composite, keep them labelled as illustrative personas and do not submit them as customer conversations. The assignment's real-interview requirement remains incomplete until these facts are confirmed.
