# Product Metrics

## North Star metric

**Qualified, completed workload audits per month** is the proposed North Star. A qualified audit is a completed report where the user reviews extracted or manually entered assumptions, supplies an approximate monthly spend band, and shows enough spend or intent to justify a real conversation with Meterline. This is more meaningful than daily active users because teams may use a lead-generation calculator only during a pricing review, budget change, or model migration.

The prototype does not yet store qualified leads, so this metric cannot be measured reliably. It requires a privacy-reviewed backend and explicit consent before personal or company data is persisted. A local report should not count as a qualified lead until the user confirms workload assumptions and requests follow-up.

## Three input metrics

1. **Audit completion rate:** completed reports divided by calculator starts. This shows whether users can provide enough workload data to reach a result.
2. **Assumption review rate:** reports where users inspect and confirm the model, request count, and token estimates before calculation. This is a trust and data-quality signal.
3. **Qualified follow-up rate:** completed audits that meet agreed spend/fit criteria and result in a voluntarily requested follow-up. This connects the calculator to Meterline's commercial outcome.

## First instrumentation

Instrument anonymous events for calculator start, workload line added/removed, AI extraction success/failure, manual fallback, assumption edited, report calculated, share link created, and follow-up requested. Record model-catalogue version and pricing snapshot date with each report. Do not log raw prompts, email addresses, or company names in analytics. Keep consent and retention rules explicit when adding backend lead storage.

Add a correlation ID to intake requests and record latency, HTTP outcome, retry count, and provider token usage where available. Use aggregated monthly reporting rather than optimizing for frequent visits. Version the analytics event schema so changes to the definition of “completed audit” do not silently rewrite historical conversion rates. Separate internal preview activity from public usage where possible.

## Direction-change threshold

After 100 completed audits, investigate the direction if fewer than 10% qualify for a Meterline conversation, or fewer than 30% of users who start an audit reach a result. These are proposed thresholds, not measured baselines. Low completion suggests simplifying intake; strong completion but weak qualification suggests the target segment or savings proposition is wrong. If more than 20% of AI extractions need major manual correction, improve the prompt or make manual entry the default.

Report frequency, referral use, and qualified follow-up matter more than daily active users. The first dashboard should show monthly starts, completions, corrections, qualification, follow-up, and pricing-catalogue freshness. Do not inflate the North Star with local refreshes or multiple previews from the same unqualified visitor.
