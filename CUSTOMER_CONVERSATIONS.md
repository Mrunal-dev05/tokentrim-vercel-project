# Customer Conversations

## Research integrity statement

**Live customer conversations completed: 0.** No 10–15 minute interviews were conducted for this submission. This file therefore does **not** claim to satisfy the assignment's requirement for three real conversations. The notes below are secondary research from public developer discussions. Usernames are community handles, not verified real names or initials; roles, company stages, and spend claims are self-reported and have not been independently verified.

The assignment explicitly requires three real interviews and says invented interviews are an instant rejection. These public posts must not be represented as interviews, and the posts' authors have not consented to be presented as TokenTrim interview participants.

## Public signal 1 — Production agent workload and provider substitution

- **Source handle:** `AshtavakraNondual` (Reddit handle; identity and role not verified)
- **Community:** r/ClaudeCode
- **Thread date:** 20 April 2026 (displayed by Reddit as approximately three months before the research check)
- **Company stage:** Not stated.
- **Workload context:** The commenter describes production agents used at work, not coding assistants. They report 10–15 million tokens per 24 hours and say Anthropic API use would have cost at least $40,000 per month, so their team moved to Gemini. They also mention Google startup credits of $250,000. These are unverified self-reported estimates, not audited bills.
- **Public statements:** “we had to switch to Gemini”; “10 - 15m tokens per 24h”; “Anthropic would cost us like 40k a month at least”.
- **Most useful signal:** Provider choice can be driven by expected workload economics at production scale, not only model quality. Cost estimates, traffic volume, and available credits all affect the decision.
- **Product implication:** TokenTrim should show the assumed request volume and token mix behind every estimate, distinguish list-price estimates from credits/contract discounts, and make it easy to compare providers without implying that model quality is interchangeable.
- **Source:** https://www.reddit.com/r/ClaudeCode/comments/1sqo251/heavy_api_users_how_much_money_are_you_burning/

## Public signal 2 — Per-call cost tracking and guardrails

- **Source handle:** `EDC_KIT` (Reddit handle; identity and role not verified)
- **Community:** r/SaasDevelopers, in a discussion about managing LLM API costs.
- **Company stage:** Not stated.
- **Approximate spend:** The commenter reports an average of $0.0178 per Claude Sonnet API call and says months of heavy testing cost less than $10. They do not state a monthly production API bill.
- **Public statements:** “.0178 per API call to claude sonnet”; “Months of heavy testing have cost me less than $10”; “per call, per user, per model”.
- **Most useful signal:** The person describes comparing cost, accuracy, and speed across models, logging at multiple levels, and adding user/system limits to prevent abuse or loops. The comment suggests that preventing runaway usage and understanding cost per unit are practical requirements, even for a relatively small bill.
- **Product implication:** TokenTrim should expose cost per workload and per request assumptions, and the real backend should enforce per-user/session limits and a server-side budget. The current browser-only cap is not sufficient.
- **Source:** https://www.reddit.com/r/SaasDevelopers/comments/1tho7vi/how_to_manage_llm_api_costs/

## Public signal 3 — Feature-level spend attribution and provider billing complexity

- **Source handle:** `[Reddit author of the post]` (the post is public; identity, role, and company stage not verified)
- **Community:** r/LLMDevs.
- **Thread date:** 11 October 2026 (Reddit displayed date).
- **Approximate spend:** Not disclosed.
- **Workload context:** The author describes paying for OpenAI API usage across a code-generation feature, a summarizer, and background workloads. They built a small logger that attaches a feature name to token usage and prices calls to identify which part of the application contributes to spend.
- **Public statements:** “OpenAI gave me one number every month: total spend”; “I wanted to know which feature in my app was spending it”; “cached reads bill at a different rate than normal input”.
- **Most useful signal:** The author points out that aggregate provider spend does not identify the feature or workflow responsible. They also describe complexity from cache reads versus writes, reasoning tokens, and provider-specific usage accounting.
- **Product implication:** TokenTrim's workload-level inputs match a real diagnostic need, but its static calculator is not a substitute for usage imports or request-level instrumentation. The report should make its pricing assumptions and omissions visible.
- **Source:** https://www.reddit.com/r/LLMDevs/comments/1x38imj/i_built_a_tiny_logger_to_prove_which_feature_was/

## Limitations and next research step

These sources provide directional evidence, not interview-quality validation. The sample is self-selected, anonymous, small, and skewed toward developers who are comfortable discussing API cost in public. Spend figures may mix personal experiments, production workloads, credits, and negotiated pricing. They should not be treated as representative market averages.

A real follow-up study still needs three separate 10–15 minute conversations with developers, founders, or engineering leads who personally approve or pay LLM API bills. For each conversation, record the date and duration, role, company stage, approximate monthly API spend, at least three verbatim quotes, the most surprising response, and the specific product decision it changed. Ask permission before recording or quoting. Until those conversations happen, the assignment's customer-interview requirement remains **incomplete**.

## Research source excluded from the evidence set

A Reddit post claiming $2,400/month across three projects contained useful cost-optimization details, but commenters questioned whether it was AI-generated. It is not used as a primary signal here because its authenticity is disputed: https://www.reddit.com/r/learnmachinelearning/comments/1rp4crt/i_audited_90_days_of_ai_api_spend_across_3/
