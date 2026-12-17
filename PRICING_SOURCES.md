# Pricing Sources

**Checked:** 2026-12-17. **Important:** this file records the numeric values currently hard-coded in `tokentrim-vercel/src/App.tsx` and identifies the official provider pages checked for freshness. It does not certify that every configured rate is still purchasable or current. Several model IDs are deprecated, retired, or no longer shown on current provider rate cards. Do not present the current app's estimates as reliable until the model catalogue and rates are refreshed.

All code rates below are USD per 1 million input/output tokens. The `batchDiscount` column is the fraction currently hard-coded by the app; it is an application assumption, not a claim that the provider offers that exact discount to every listed model.

## Server-side intake model — Gemini 3 Flash Preview

The AI intake endpoint uses `gemini-3-flash-preview`. Google's Gemini Developer API pricing page lists standard paid-tier text input at **$0.50 per 1M tokens** and output at **$3.00 per 1M tokens**, with context-cache read pricing listed separately. Source: [Gemini Developer API pricing](https://ai.google.dev/gemini-api/docs/pricing) — checked 2026-12-17.

The API guard limits the request body to 24,000 bytes, the user description to 1,500 characters, the system prompt to 9,000 characters, the response schema to 7,000 characters, and output to 900 tokens. It reserves $0.02 per accepted request and stops after 250 accepted calls in a UTC day (250 × $0.02 = $5 nominal reserved budget). The reservation is a conservative request-count control, **not a token-usage ledger**; it must be recalculated if the model, provider rate, or input/output bounds change. The API fails closed if the Gemini key or Upstash Redis variables are absent.

## OpenAI

Official source: [OpenAI API pricing](https://developers.openai.com/api/docs/pricing) — checked 2026-12-17.

| Model in code | Input | Output | Cache read | Code batch discount | Audit |
|---|---:|---:|---:|---:|---|
| GPT-4o | $2.50 | $10.00 | $1.25 | 50% | Stale: current pricing page marks GPT-4o deprecated; current listed price is not the value in this app. |
| GPT-4o mini | $0.15 | $0.60 | $0.075 | 50% | Stale: current pricing page marks GPT-4o mini deprecated; current listed price is not the value in this app. |
| GPT-4.1 nano | $0.10 | $0.40 | $0.025 | 50% | Re-check exact model availability and rate; not validated by this repository. |

The same `batchDiscount: 0.50` value is configured for all three entries. It needs to be tied to the correct API batch pricing terms before production use.

## Anthropic

Official source: [Claude API pricing documentation](https://platform.claude.com/docs/en/about-claude/pricing) — checked 2026-12-17.

| Model in code | Input | Output | Cache read | Code batch discount | Audit |
|---|---:|---:|---:|---:|---|
| Claude Sonnet 4 | $3.00 | $15.00 | $0.30 | 50% | Older model name; not validated against the current model rate card. |
| Claude 3.5 Haiku | $0.80 | $4.00 | $0.08 | 50% | Older model name; not validated against the current model rate card. |
| Claude 3 Haiku | $0.25 | $1.25 | $0.03 | 50% | Older model name; not validated against the current model rate card. |

The application models cache reads but does not model cache-write charges. The 50% batch field is a generic hard-coded assumption and must be checked against the provider's actual batch rules.

## Google Gemini

Official sources: [Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing) and [Google Cloud Model Garden pricing](https://cloud.google.com/model-garden/pricing) — checked 2026-12-17.

| Model in code | Input | Output | Cache read | Code batch discount | Audit |
|---|---:|---:|---:|---:|---|
| Gemini 2.5 Pro | $1.25 | $10.00 | $0.31 | 50% | The code's base input/output pair matches the listed standard rate for the documented 2.5 Pro context tier; cache and batch assumptions still need context/eligibility checks. |
| Gemini 2.5 Flash | $0.15 | $0.60 | $0.0375 | 50% | Mismatch: the current official rate card displays different standard input/output rates for Gemini 2.5 Flash. |
| Gemini 2.0 Flash-Lite | $0.075 | $0.30 | $0.01875 | 50% | Confirm model availability and exact current rate before retaining this entry. |

Google pricing can depend on model version, context length, modality, caching, and processing tier. The current cost engine does not model all such dimensions.

## Mistral

Official source: [Mistral API pricing](https://docs.mistral.ai/inference/pricing) — checked 2026-12-17.

| Model in code | Input | Output | Cache read | Code batch discount | Audit |
|---|---:|---:|---:|---:|---|
| Mistral Large | $2.00 | $6.00 | Not configured | 50% | Current rate card lists newer Mistral Large models and different prices. |
| Mistral Small 3.1 | $0.10 | $0.30 | Not configured | 50% | Re-check exact model version and rate; current catalogue has newer Small family entries. |
| Ministral 3B | $0.04 | $0.04 | Not configured | 50% | Re-check exact model version and rate; current rate card lists newer Ministral 3 family pricing. |

No prompt-cache read price is configured for these entries. The 50% batch discount is an app assumption and is not proven by the model records.

## DeepSeek

Official source: [DeepSeek API model pricing](https://api-docs.deepseek.com/quick_start/pricing/) — checked 2026-12-17.

| Model in code | Input | Output | Cache read | Code batch discount | Audit |
|---|---:|---:|---:|---:|---|
| DeepSeek-R1 | $0.55 | $2.19 | $0.14 | 50% | The current official rate card focuses on newer V4 model IDs; this entry is not validated against the current schedule. |
| DeepSeek-V3 | $0.27 | $1.10 | $0.07 | 50% | Legacy model entry; verify model alias, cache pricing, and peak/off-peak billing before use. |
| DeepSeek-V3 Off-Peak | $0.135 | $0.55 | $0.035 | 0% | The app hard-codes a separate off-peak model entry. Current provider pricing uses different model names and explicit peak/off-peak rules; this entry must be replaced or revalidated. |

The application does not model DeepSeek's full peak/off-peak schedule or all cache conditions.

## Groq-hosted Llama

Official sources: [Groq supported models and pricing](https://console.groq.com/docs/models) and [Groq model deprecations](https://console.groq.com/docs/deprecations) — checked 2026-12-17.

| Model in code | Input | Output | Cache read | Code batch discount | Audit |
|---|---:|---:|---:|---:|---|
| Llama 3.3 70B | $0.59 | $0.79 | Not configured | 25% | Groq announced shutdown for developer-tier usage on 2026-08-16; the current model page lists it as enterprise/contact-sales. |
| Llama 4 Scout 17B | $0.11 | $0.34 | Not configured | 25% | Groq's deprecation page records shutdown on 2026-07-17. |
| Llama 3.1 8B Instant | $0.05 | $0.08 | Not configured | 25% | Groq's deprecation page records shutdown on 2026-08-16 for developer-tier usage. |

The current code therefore contains three Groq entries that should not be represented as generally available developer-tier choices. The hard-coded 25% batch discount is not substantiated by the current model pricing table.

## Cross-provider assumptions that are not provider prices

- Prompt caching savings are calculated from the configured input rate minus `cacheReadPer1M`; cache-write costs and provider-specific cache eligibility are not modeled.
- The code applies a fixed batch discount per model entry (50% for most providers and 25% for Groq) to the batch-eligible share. These values are not verified per model in the code.
- Meterline committed capacity is modeled as a flat 20% reduction after the other levers. This is an assignment assumption, not a public provider list price.
- The routing destination is hard-coded as Gemini 2.0 Flash-Lite. Its model availability and price must be refreshed before production use.

## Required next step

Refresh the model list and rate table from current official provider pages, record the exact model ID, standard input/output price, cache-read and cache-write rates where applicable, batch schedule, context tier, pricing mode, and the date checked. Then update the same constants in `src/App.tsx` and add tests that pin the calculations to the refreshed values.
