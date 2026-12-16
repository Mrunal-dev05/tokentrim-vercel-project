# Landing Page Copy

## Hero

**Headline:** Cut your LLM API bill without guessing.

**Subheadline:** Audit token spend, compare model tiers, and estimate savings from caching, batching, routing, and committed capacity.

**Primary CTA:** Audit my LLM spend

**Secondary CTA:** Try a sample workload

## Social proof

> **Mocked example — not a real customer quote.**
>
> “We used the audit to identify workloads worth reviewing before our next model renewal.”
>
> — Example engineering lead, fictional placeholder

Do not publish this as a testimonial. Replace it only with a real, permissioned customer quote.

## Frequently asked questions

### Is my data stored?

Editable workload data is saved in your browser's localStorage. The shareable report encodes selected workload fields in the URL hash. The current prototype does not connect to a database or store lead details on a backend. Do not put confidential workloads into a shared URL.

### How accurate is this?

The result is an estimate based on the token counts you enter and a static model-price catalogue. Provider pricing and model availability change. Some catalogue entries are stale and need refreshing, so the current estimate should not be used as an invoice forecast or purchasing commitment.

### Does the AI decide which model is cheapest?

No. Gemini is used only to turn plain-English descriptions into structured workload fields. The cost engine and recommendation ranking run as deterministic application code. Review AI-inferred values before calculating.

### What happens if AI extraction fails?

The app displays an error and leaves the manual workload editor available. You can continue by entering the model, monthly request count, token counts, task type, quality requirement, repeated-prefix share, and batch-eligible share yourself.

### Does submitting my email save or email my report?

Not in the current prototype. The email field is validated in the browser, but there is no connected lead database or transactional email provider. The app generates a shareable URL; it does not send an email or subscribe the user to price alerts.
