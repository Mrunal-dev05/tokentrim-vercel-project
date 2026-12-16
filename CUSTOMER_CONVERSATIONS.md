# Customer Conversations

These notes are based on three participant conversations supplied by the project author. Participant identifiers are anonymized. Spend and workload figures are approximate and self-reported; they have not been independently audited. Direct quotations below are reproduced as supplied in the interview notes.

## Interview 1 — Participant P-01

- **Date:** December 11, 2026
- **Duration and format:** 11 minutes; WhatsApp audio call
- **Profile:** College hackathon builder and indie developer; final-year CS student building AI web apps for hackathons and side projects.
- **Company stage:** Student / early indie project.
- **Stack:** OpenAI `gpt-4o` as the primary model and Google `gemini-1.5-flash` as a secondary model.
- **Workload:** AI resume analyser and ATS score generator.
- **Estimated monthly volume:** Approximately 18,000 requests.
- **Average tokens per request:** Approximately 1,800 input and 450 output.
- **Repeated-prefix share:** Approximately 55%, due to a static ATS evaluation rubric and JSON schema repeated on calls; the notes say this was not cached.
- **Batch-eligible share:** 0%, because the workflow is real-time and user-facing.
- **Estimated monthly spend:** Approximately $55 (around ₹4,400–₹4,600; the notes contain both rounded rupee estimates).

### Verbatim quotes

1. “Honestly, I didn't even know prompt caching was a thing I had to structure for—I just copy-pasted my rubric into the prompt string and shipped it.”
2. “I tried swapping to a cheaper Flash model for one night, my JSON parser threw errors on 2 out of 10 resumes, and I just switched back to 4o because I didn't have time to debug prompts.”
3. “Once the starter credits ran out and ₹4,400 hit my debit card, I actually thought about taking the site down because I couldn't tell which part of the prompt was eating all the tokens.”

### What stood out and product impact

The strongest signal was not simply that a smaller model cost less: the participant had already tried a cheaper model, but inconsistent structured output caused parser failures. For a solo student builder, the debugging time and risk to a working app outweighed the expected token savings. The repeated rubric and schema also created a clear prompt-caching opportunity that the developer had not considered.

This conversation supports making schema reliability and migration risk visible alongside price. TokenTrim should show the repeated-prefix assumption, explain the caching lever, and make clear that a cheaper model recommendation still needs output-format evaluation before production use. The report should help a small builder understand both potential savings and the work required to adopt them.

## Interview 2 — Participant P-02

- **Date:** December 13, 2026
- **Duration and format:** 14 minutes; Google Meet call following LinkedIn outreach
- **Profile:** Solo technical founder of a document-processing SaaS with approximately 40 paying B2B clients.
- **Company stage:** Early-stage B2B SaaS.
- **Stack:** Anthropic `claude-3.5-sonnet` for extraction and OpenAI `gpt-4o-mini` for tagging.
- **Workload:** Contract clause extraction, risk flagging, and nightly compliance summaries.
- **Estimated monthly volume:** Approximately 85,000 requests.
- **Average tokens per request:** Approximately 4,200 input and 600 output.
- **Repeated-prefix share:** Approximately 70%, from standard legal guidelines and clause definitions; partially cached according to the notes.
- **Batch-eligible share:** Approximately 60%, from nightly compliance reports and bulk folder audits.
- **Estimated monthly spend:** Approximately $720 (around ₹60,500).

### Verbatim quotes

1. “I know I'm overpaying for the nightly summaries—they literally run while everyone is asleep, so latency doesn't matter at all. I just haven't calculated if moving to Batch API saves me $50 or $300.”
2. “If a tool showed me 'keep Sonnet for clause reasoning, move classification to mini, turn on Batch for nightly jobs, save $280/month,' I'd actually block out a Saturday to do it.”
3. “We left PDF type classification on Sonnet from the MVP days simply because it worked—nobody goes back to refactor a working endpoint until margins start hurting.”

### What stood out and product impact

The founder could identify likely waste but had not prioritized the engineering work needed to change it. Nightly jobs were still handled synchronously because implementing asynchronous batch processing and webhook handling took time. Simple document classification also remained on a stronger model because that was how the MVP had originally shipped. The participant's stated threshold was a concrete, actionable savings estimate that justified spending a Saturday on the migration.

This points to a report that should group workloads by task and latency tolerance rather than recommending one cheaper model for the entire application. TokenTrim should show the estimated savings from moving classification to a smaller model separately from savings on batch-eligible work. It should also make assumptions explicit so the founder can decide whether the expected benefit is worth implementation and evaluation effort.

## Interview 3 — Participant P-03

- **Date:** December 15, 2026
- **Duration and format:** 12 minutes; voice call with LinkedIn / Slack follow-up
- **Profile:** Backend / AI engineer at a growth-stage SaaS startup with approximately 25 employees.
- **Company stage:** Growth-stage startup.
- **Stack:** OpenAI `gpt-4o` across production endpoints.
- **Workload:** Real-time customer-support copilot plus end-of-day ticket auto-tagging and QA scoring.
- **Estimated monthly volume:** Approximately 240,000 requests.
- **Average tokens per request:** Approximately 1,300 input and 320 output.
- **Repeated-prefix share:** Approximately 65%, from knowledge-base context and support-tone instructions; described as uncached.
- **Batch-eligible share:** Approximately 30%, from ticket tagging and QA scoring.
- **Estimated monthly spend:** Approximately $1,850 (around ₹1,55,000).

### Verbatim quotes

1. “Putting the live timestamp at the top of the system prompt was basically burning money silently—we thought we were getting cache hits, and we weren't.”
2. “My manager doesn't care about token pricing tables per million. He wants one sheet that says: here's our current $1,800 burn, here's the $650 we save without touching customer-facing quality.”
3. “After that retry loop spiked our bill 2.3x in a single week, leadership basically froze new AI features until we could show a real plan to cut spend by 35–40%.”

### What stood out and product impact

The participant emphasized that seemingly minor prompt changes, such as inserting a live timestamp into a repeated system prompt, can undermine caching. They also described the need to present savings in a format management can act on: current monthly burn, projected savings, and an explanation of whether customer-facing quality changes. A retry-loop incident made cost controls a reliability concern as well as a pricing concern.

The supplied workload summary separately describes a 2.5× bill spike over the previous month, while the quoted statement says 2.3× in a single week. These are retained as stated in the notes and should be reconciled with the participant before being used as a precise incident metric. The product implication is to make assumptions and savings levers auditable, distinguish retries from baseline demand where usage data is available, and show a quality-preserving savings scenario that an engineer can explain to leadership.

## Cross-interview product implications

Across these three conversations, the repeated themes were implementation friction, lack of visibility into repeated-token costs, and the need to justify model changes with evidence. The small developer needed safe structured-output behavior; the SaaS founder needed a clear breakdown of task-based routing and asynchronous batch savings; the growth-stage engineer needed auditability, quality safeguards, and a management-ready ROI summary.

These conversations informed the emphasis on per-workload calculations, visible caching and batch assumptions, quality-tier constraints, and a breakdown of savings levers rather than a single headline estimate. The workload and spend figures remain participant estimates and must be refreshed against provider usage exports before being treated as exact cost baselines.
