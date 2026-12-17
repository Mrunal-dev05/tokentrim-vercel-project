# Model Quality Tiers

**Catalogue checked:** 2026-12-17. **Current entries:** 17 across six providers.

## How the ranks are used

The calculator maps the user's quality requirement to a minimum task rank:

| User setting | Minimum rank |
|---|---:|
| must stay frontier | 3 |
| good enough is fine | 2 |
| cheapest that works | 1 |

Ranks are product heuristics used to filter candidate models before price sorting. They are **not** measured cross-provider quality equivalence, and they do not imply that a model is suitable for every task without evaluation. A task rank is deliberately conservative and should be replaced with measured task-specific evaluations before this tool is used to make a production migration decision.

Task order in the catalogue: **Chat / Classification & extraction / Summarisation / Code generation / RAG & Q&A / Agentic & multi-step**.

## Current placements encoded in source

| Provider | Model / API ID | Product tier | Task ranks | Availability and source |
|---|---|---|---|---|
| OpenAI | GPT-6.3 Astra — `gpt-6.3-astra` | Flagship | 3 / 3 / 3 / 3 / 3 / 3 | Current flagship for hardest reasoning/coding. [Model docs](https://developers.openai.com/api/docs/models), [pricing](https://developers.openai.com/api/docs/pricing). |
| OpenAI | GPT-6.2 Sol — `gpt-6.2-sol` | Mid-tier | 2 / 2 / 2 / 2 / 2 / 2 | General-purpose balance. [Model docs](https://developers.openai.com/api/docs/models), [pricing](https://developers.openai.com/api/docs/pricing). |
| OpenAI | GPT-6 Luna — `gpt-6-luna` | Smallest | 1 / 2 / 1 / 1 / 1 / 1 | High-volume/bounded tasks; classification receives rank 2 as a heuristic. [Model docs](https://developers.openai.com/api/docs/models), [pricing](https://developers.openai.com/api/docs/pricing). |
| Anthropic | Claude Fable 5.2 — `claude-fable-5-2` | Flagship | 3 / 3 / 3 / 3 / 3 / 3 | Demanding reasoning and long-horizon agentic work. [Model overview](https://platform.claude.com/docs/en/models/overview), [pricing](https://platform.claude.com/docs/en/about-claude/pricing). |
| Anthropic | Claude Sonnet 5.5 — `claude-sonnet-5-5` | Mid-tier | 2 / 2 / 2 / 2 / 2 / 2 | Speed/intelligence balance. [Model overview](https://platform.claude.com/docs/en/models/overview), [pricing](https://platform.claude.com/docs/en/about-claude/pricing). |
| Anthropic | Claude Haiku 5.5 — `claude-haiku-5-5` | Smallest | 1 / 1 / 1 / 1 / 1 / 1 | High-volume classification, extraction, and routing. [Model overview](https://platform.claude.com/docs/en/models/overview), [pricing](https://platform.claude.com/docs/en/about-claude/pricing). |
| Google | Gemini 3.1 Pro Preview — `gemini-3.1-pro-preview` | Flagship | 3 / 3 / 3 / 3 / 3 / 3 | Advanced reasoning and agentic work; preview status matters. [Pricing/model details](https://ai.google.dev/gemini-api/docs/pricing). |
| Google | Gemini 3.6 Flash — `gemini-3.6-flash` | Mid-tier | 2 / 2 / 2 / 2 / 2 / 2 | Higher-intelligence Flash model designed for speed. [Pricing/model details](https://ai.google.dev/gemini-api/docs/pricing). |
| Google | Gemini 3.1 Flash-Lite — `gemini-3.1-flash-lite` | Smallest | 1 / 1 / 1 / 1 / 1 / 1 | Cost-efficient model for high-volume and simple processing. [Pricing/model details](https://ai.google.dev/gemini-api/docs/pricing). |
| Mistral | Mistral Large 4 — `mistral-large-4-0` | Flagship | 3 / 3 / 3 / 3 / 3 / 3 | GA; Mistral describes it as its most capable agentic/coding model. [Model card](https://docs.mistral.ai/models/mistral-large-4-0), [pricing](https://docs.mistral.ai/inference/pricing). |
| Mistral | Mistral Small 4 — `mistral-small-4-0-26-03` | Mid-tier | 2 / 2 / 2 / 2 / 2 / 2 | GA hybrid instruct/reasoning/coding model. [Model card](https://docs.mistral.ai/models/mistral-small-4-0-26-03), [pricing](https://docs.mistral.ai/inference/pricing). |
| Mistral | Ministral 3 3B — `ministral-3b-2512` | Smallest | 1 / 1 / 1 / 1 / 1 / 1 | Small model placement is based on its published size and intended efficiency; validate task quality before production use. [Model catalogue](https://docs.mistral.ai/models), [vision/model API reference](https://docs.mistral.ai/inference/conversations/vision), [pricing](https://docs.mistral.ai/inference/pricing). |
| DeepSeek | DeepSeek V4 Pro — `deepseek-v4-pro` | Flagship | 3 / 3 / 3 / 3 / 3 / 3 | Current supported API model; high-capability tier placement is a product judgment. [API models/pricing](https://api-docs.deepseek.com/quick_start/pricing/). |
| DeepSeek | DeepSeek Flash (V4.1) — `deepseek-flash` | Mid-tier | 2 / 2 / 2 / 2 / 2 / 2 | Current supported API model; high-volume Flash family. [API models/pricing](https://api-docs.deepseek.com/quick_start/pricing/). |
| Groq | GPT-OSS 120B — `openai/gpt-oss-120b` | Flagship | 3 / 3 / 3 / 3 / 3 / 3 | Production hosted open-weight model; rank is a heuristic, not a direct benchmark comparison. [Groq model/pricing](https://console.groq.com/docs/model/openai/gpt-oss-120b), [supported models](https://console.groq.com/docs/models). |
| Groq | GPT-OSS 20B — `openai/gpt-oss-20b` | Mid-tier | 2 / 2 / 2 / 2 / 2 / 2 | Production hosted open-weight model. [Groq model/pricing](https://console.groq.com/docs/model/openai/gpt-oss-20b), [supported models](https://console.groq.com/docs/models). |
| Groq | Qwen 3.8 27B — `qwen/qwen3.8-27b` | Smallest (preview) | 1 / 1 / 1 / 1 / 1 / 1 | Preview-only; not a production recommendation. It is included to represent the published preview model, not because it is cheaper or proven weaker than GPT-OSS 20B. [Groq model page](https://console.groq.com/docs/model/qwen/qwen3.8-27b), [supported models](https://console.groq.com/docs/models). |

## Availability gaps and catalogue constraints

- **DeepSeek exposes two current API model IDs** on its official model/pricing page. The catalogue includes only those two. It does not invent a third model solely to satisfy a three-tier shape.
- **Groq Qwen 3.8 27B is a preview model.** It is visibly labelled preview in the app and should not be treated as a stable production option. The two GPT-OSS entries are listed as production models.
- GPT-4o/GPT-4o mini, Claude 3.x, Gemini 2.5/2.0, older Mistral entries, and older Groq Llama models from the prior catalogue were removed because current docs indicate deprecation/retirement or show newer supported options.

## Where judgment was used

The provider documentation describes intended use, capabilities, or model positioning. It does not prove that each provider's “flagship”, “mid-tier”, or “smallest” model is equivalent to another provider's model on every workload. The task ranks in source are an initial conservative routing policy, not a public benchmark leaderboard.

Before recommending a migration, run a representative evaluation set for the actual task, record model/version, prompt version, structured-output validity, latency, and quality criteria, then update the task ranks from those results. In particular:

- Test JSON/schema compliance for classification and extraction.
- Test factuality and citation/grounding quality for RAG and Q&A.
- Test code acceptance rate and regression rate for code-generation tasks.
- Test multi-step completion and tool-call success for agentic tasks.
- Compare quality and cost on the same prompt set before downgrading a frontier workload.

Pricing and availability details are maintained separately in [PRICING_SOURCES.md](PRICING_SOURCES.md).
