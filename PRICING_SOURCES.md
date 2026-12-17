# Pricing Sources

**Checked:** 2026-12-17. All prices are USD per 1 million tokens (MTok) unless noted. The catalogue contains 17 model entries across six providers. Prices below are the standard input/output rates used by the deterministic cost engine, except DeepSeek where the conservative peak-hour rate is used.

> **Estimate limitations:** the calculator does not model all context-length tiers, provider-specific tokenizers, cache-write fees, cache-storage fees, regional premiums, or every pricing modifier. The cache calculation uses the published cache-read rate but subtracts no cache-write or storage cost. Batch discounts are applied as a percentage to post-cache spend. Treat estimates as directional scenarios, not invoices or purchasing quotations.

## OpenAI

Official sources: [API pricing](https://developers.openai.com/api/docs/pricing) and [Models](https://developers.openai.com/api/docs/models) — checked 2026-12-17.

| API model ID | Display name | Input | Output | Cached input | Batch discount |
|---|---|---:|---:|---:|---:|
| `gpt-6.3-astra` | GPT-6.3 Astra | $8.00 | $40.00 | $0.40 | 50% |
| `gpt-6.2-sol` | GPT-6.2 Sol | $2.00 | $10.00 | $0.10 | 50% |
| `gpt-6-luna` | GPT-6 Luna | $0.10 | $0.50 | $0.01 | 50% |

The pricing page lists eligible Batch API rates at 50% of standard for these models. This application uses the standard rate as baseline and a 50% discount on batch-eligible post-cache spend. The implementation does not separately model prompt-cache write charges (30-minute or 12-hour writes).

## Anthropic

Official sources: [Claude model overview](https://platform.claude.com/docs/en/models/overview), [Pricing](https://platform.claude.com/docs/en/about-claude/pricing), and [Prompt caching pricing](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) — checked 2026-12-17.

| API model ID | Display name | Input | Output | Cache read | Batch discount |
|---|---|---:|---:|---:|---:|
| `claude-fable-5-2` | Claude Fable 5.2 | $8.00 | $40.00 | $0.20 | 50% |
| `claude-sonnet-5-5` | Claude Sonnet 5.5 | $2.00 | $10.00 | $0.10 | 50% |
| `claude-haiku-5-5` | Claude Haiku 5.5 | $0.10 | $0.50 | $0.01 | 50% |

Haiku 5.5 rates shown here are for prompts up to 100,000 tokens. Larger prompts have higher input/output/cache rates; the calculator does not model that context-dependent tier. Anthropic's Batch API applies a 50% input/output discount. Cache-write charges (5-minute and 1-hour) are not included in the calculator's cache savings.

## Google Gemini

Official source: [Gemini Developer API pricing](https://ai.google.dev/gemini-api/docs/pricing) — checked 2026-12-17.

| API model ID | Display name | Input | Output | Cache read | Batch discount |
|---|---|---:|---:|---:|---:|
| `gemini-3.1-pro-preview` | Gemini 3.1 Pro Preview | $2.00 | $12.00 | $0.20 | 50% |
| `gemini-3.6-flash` | Gemini 3.6 Flash | $1.50 | $7.50 | $0.15 | 50% |
| `gemini-3.1-flash-lite` | Gemini 3.1 Flash-Lite | $0.25 | $1.50 | $0.025 | 50% |

Gemini 3.1 Pro prices in the catalogue assume prompts up to 200,000 tokens; larger prompts have higher rates. Google's paid-tier Batch API lists a 50% cost reduction. Context-cache storage is billed separately (per million cached tokens per hour) and is not included in the savings calculation.

## Mistral

Official sources: [API pricing](https://docs.mistral.ai/inference/pricing), [Batch processing](https://docs.mistral.ai/inference/batch-processing), and [Model catalogue](https://docs.mistral.ai/models) — checked 2026-12-17.

| API model ID | Display name | Input | Output | Cached input | Batch discount |
|---|---|---:|---:|---:|---:|
| `mistral-large-4-0` | Mistral Large 4 | $0.70 | $2.10 | $0.07 | 50% |
| `mistral-small-4-0-26-03` | Mistral Small 4 | $0.15 | $0.60 | $0.015 | 50% |
| `ministral-3b-2512` | Ministral 3 3B | $0.10 | $0.10 | $0.01 | 50% |

Mistral's Batch Processing documentation describes a 50% discount. The cache-hit rates shown are the published cached-input rates. Any cache-write or cache-storage terms not represented in that rate card are not modelled here.

## DeepSeek

Official sources: [Models & pricing](https://api-docs.deepseek.com/quick_start/pricing/) and [API introduction](https://api-docs.deepseek.com/) — checked 2026-12-17.

| API model ID | Display name | Input (peak) | Output (peak) | Cache hit (peak) | Batch discount |
|---|---|---:|---:|---:|---:|
| `deepseek-v4-pro` | DeepSeek V4 Pro | $1.32 | $3.96 | $0.044 | 0% |
| `deepseek-flash` | DeepSeek Flash (V4.1) | $0.30 | $1.20 | $0.006 | 0% |

DeepSeek documents peak and off-peak prices; the application uses peak rates for a conservative baseline. Off-peak rates for input, output, and cache hits are 50% lower. The current official API model page lists these two model IDs; a third current DeepSeek API model was not added or invented. No DeepSeek Batch discount is applied because the checked API price schedule does not document one.

## Groq-hosted open-weight models

Official sources: [Supported models and prices](https://console.groq.com/docs/models), [GPT-OSS 120B pricing](https://console.groq.com/docs/model/openai/gpt-oss-120b), [GPT-OSS 20B pricing](https://console.groq.com/docs/model/openai/gpt-oss-20b), and [Structured outputs](https://console.groq.com/docs/structured-outputs) — checked 2026-12-17.

| API model ID | Display name | Input | Output | Cached input | Batch discount | Availability |
|---|---|---:|---:|---:|---:|---|
| `openai/gpt-oss-120b` | GPT-OSS 120B on Groq | $0.33 | $0.71 | $0.17 | 0% | Production |
| `openai/gpt-oss-20b` | GPT-OSS 20B on Groq | $0.17 | $0.36 | $0.09 | 0% | Production |
| `qwen/qwen3.8-27b` | Qwen 3.8 27B on Groq | $0.80 | $4.00 | Not listed | 0% | Preview |

Groq lists GPT-OSS 120B and 20B as production models and publishes cached-input rates for both. Qwen 3.8 27B is listed as a preview model; it is included only as a clearly marked preview catalogue entry, not as a production recommendation. The checked Groq price list does not list Batch API discounts for these models, so the application applies none.

## Cross-provider assumptions in the cost engine

1. **Prompt caching:** cache savings are estimated as repeated-prefix tokens multiplied by (standard input price − published cache-read price). Cache writes, cache-storage duration, minimum cache-prefix lengths, cache hit probability, and provider-specific eligibility are not included. The result may overstate net savings.
2. **Batch:** the model's configured batch discount is applied to the share of requests marked as delay-tolerant, after cache savings. Only providers with a documented discount in the sources above have a non-zero batch rate.
3. **Routing:** the current engine routes a fixed 35% of eligible non-batch chat, RAG, and classification traffic to Gemini 3.1 Flash-Lite. This is an explicit scenario assumption, not a measured traffic split.
4. **Meterline committed capacity:** the engine applies a flat 20% reduction after the provider-level levers. This is an assignment assumption, not a published Meterline commercial offer.
5. **Quality:** model ranks are task-level product heuristics. They are not a claim of measured cross-provider equivalence; see [MODEL_TIERS.md](MODEL_TIERS.md).

## Maintenance

Re-check the official source pages before using the estimates for a real purchasing decision. Record the model ID, standard and cache rates, batch policy, context thresholds, availability state, and the date checked. Update the catalogue and automated tests together. The app should never label these estimates as verified savings or audited customer spend.
