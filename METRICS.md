# Product Metrics

## North Star metric

**Qualified, completed workload audits per month** is the proposed North Star metric. A qualified audit is a completed report where the user has reviewed the extracted or manually entered assumptions, supplied an approximate monthly spend band, and the result indicates enough spend or intent to justify a real conversation with Meterline. This is more meaningful than daily active users because the product is a lead-generation calculator that most teams may use only during a pricing review, budget change, or model migration.

The current prototype does not yet store qualified leads, so this metric cannot be measured reliably today. It requires a privacy-reviewed backend and a clear consent step before personal or company data is persisted.

## Three input metrics

1. **Audit completion rate:** completed reports divided by calculator starts. This shows whether users can provide enough workload data to reach a result.
2. **Assumption review rate:** reports where users inspect and confirm the model, request count, and token estimates before calculation. This is a trust and data-quality signal, not just a UI interaction.
3. **Qualified follow-up rate:** completed audits that meet the agreed spend/fit criteria and result in a voluntarily requested follow-up. This connects the calculator to Meterline's commercial outcome.

## First instrumentation

Instrument anonymous events for calculator start, workload line added/removed, AI extraction success/failure, manual fallback, assumption edited, report calculated, share link created, and follow-up requested. Record model-catalogue version and pricing snapshot date with each report. Do not log raw prompts, email addresses, or company names in analytics. Keep consent and retention rules explicit when adding backend lead storage.

## Direction-change threshold

After 100 completed audits, investigate the product direction if fewer than 10% are qualified for a Meterline conversation, or if fewer than 30% of users who start an audit reach a result. Those numbers are proposed decision thresholds, not measured baselines. A low completion rate suggests simplifying intake; strong completion but weak qualification suggests the target segment or savings proposition is wrong. Report frequency and referral use matter more than daily active users.
