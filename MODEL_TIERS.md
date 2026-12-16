# Model Quality Tiers

## What the code currently does

The model catalogue in `tokentrim-vercel/src/App.tsx` contains 18 hard-coded entries. It labels each entry as `flagship`, `mid-tier`, or `smallest`, then assigns a task-specific integer rank:

- Rank 3: treated by the app as the highest quality requirement.
- Rank 2: treated as an intermediate quality level.
- Rank 1: treated as the lowest-cost / minimum quality level.

The user-facing quality settings map to a minimum rank as follows:

| User setting | Minimum rank |
|---|---:|
| must stay frontier | 3 |
| good enough is fine | 2 |
| cheapest that works | 1 |

The optimizer filters all catalogue entries by the selected task's rank, sorts the remaining candidates by estimated cost, and chooses the cheapest eligible model. This is a cross-provider heuristic, not a measured benchmark comparison.

## Current placements encoded in source

Task order in the tables: Chat / Classification & extraction / Summarisation / Code generation / RAG & Q&A / Agentic & multi-step.

| Provider | Model | Label in code | Task ranks |
|---|---|---|---|
| OpenAI | GPT-4o | flagship | 3 / 3 / 3 / 3 / 3 / 3 |
| OpenAI | GPT-4o mini | mid-tier | 2 / 2 / 2 / 2 / 2 / 2 |
| OpenAI | GPT-4.1 nano | smallest | 1 / 2 / 1 / 1 / 1 / 1 |
| Anthropic | Claude Sonnet 4 | flagship | 3 / 3 / 3 / 3 / 3 / 3 |
| Anthropic | Claude 3.5 Haiku | mid-tier | 2 / 2 / 2 / 2 / 2 / 2 |
| Anthropic | Claude 3 Haiku | smallest | 1 / 2 / 1 / 1 / 1 / 1 |
| Google | Gemini 2.5 Pro | flagship | 3 / 3 / 3 / 3 / 3 / 3 |
| Google | Gemini 2.5 Flash | mid-tier | 2 / 2 / 2 / 2 / 2 / 2 |
| Google | Gemini 2.0 Flash-Lite | smallest | 1 / 2 / 2 / 1 / 1 / 1 |
| Mistral | Mistral Large | flagship | 3 / 3 / 3 / 3 / 3 / 3 |
| Mistral | Mistral Small 3.1 | mid-tier | 2 / 2 / 2 / 2 / 2 / 1 |
| Mistral | Ministral 3B | smallest | 1 / 1 / 1 / 1 / 1 / 1 |
| DeepSeek | DeepSeek-R1 | flagship | 3 / 3 / 3 / 3 / 3 / 3 |
| DeepSeek | DeepSeek-V3 | mid-tier | 2 / 3 / 2 / 3 / 2 / 2 |
| DeepSeek | DeepSeek-V3 Off-Peak | smallest | 2 / 2 / 2 / 2 / 2 / 1 |
| Groq (Llama) | Llama 3.3 70B | flagship | 2 / 3 / 2 / 2 / 2 / 2 |
| Groq (Llama) | Llama 4 Scout 17B | mid-tier | 2 / 2 / 2 / 2 / 2 / 1 |
| Groq (Llama) | Llama 3.1 8B Instant | smallest | 1 / 2 / 1 / 1 / 1 / 1 |

## Evidence and judgment

The current implementation does not include benchmark scores, evaluation datasets, benchmark dates, or source links next to individual model placements. The tier labels and task ranks are therefore code-level judgments, not benchmark-backed conclusions. Official provider references are useful for model identity, capability descriptions, and availability, but they do not by themselves prove that one provider's model is equivalent to another provider's model for a particular task.

Provider references checked 2026-12-17:

- [OpenAI API pricing and model list](https://developers.openai.com/api/docs/pricing)
- [Anthropic model pricing](https://platform.claude.com/docs/en/about-claude/pricing)
- [Google Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing)
- [Mistral API pricing](https://docs.mistral.ai/inference/pricing)
- [DeepSeek API model pricing](https://api-docs.deepseek.com/quick_start/pricing/)
- [Groq supported models](https://console.groq.com/docs/models) and [deprecations](https://console.groq.com/docs/deprecations)

## Important catalog qualification

Several current catalogue entries are stale, deprecated, or not present on the providers' current rate cards. In particular, Groq documents shutdowns for Llama 4 Scout and developer-tier Llama 3.1 8B / Llama 3.3 70B. Some OpenAI entries are marked deprecated on the current pricing page. See PRICING_SOURCES.md. Refresh the catalogue before using these tiers to make real recommendations.

## How to make the tiers defensible

For each supported task type, choose a small representative evaluation set and compare candidate models using an appropriate public benchmark or an internal task-specific test set. Record the benchmark name, date, model version, metric, and limitation for each placement. Re-run the evaluation when model versions change. Keep the quality tier independent from price; price should decide among models only after the minimum quality bar is met.
