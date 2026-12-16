# Architecture

## Current system

The application is a Vite-served React frontend with one Vercel serverless function. There is no application database, persistent lead store, email service, queue, or separate backend service in the current repository.

```mermaid
flowchart TD
    U[User] --> UI[React + TypeScript UI]
    UI --> M[Manual workload editor]
    UI --> P[Plain-English workload text]
    P --> V[/POST api/gemini/]
    V --> G[Google Gemini API]
    G --> V
    V --> J[Gemini JSON response]
    J --> VAL[Client-side validation and normalization]
    VAL --> UI
    M --> STATE[React workload state]
    UI --> STATE
    STATE --> LS[(Browser localStorage)]
    STATE --> ENGINE[Deterministic cost engine]
    ENGINE --> REPORT[Results and savings chart]
    REPORT --> HASH[Reduced workload payload in URL hash]
    HASH --> PUBLIC[Shareable report view]
```

## Repository layout

```text
repository-root/
├── README.md
├── ARCHITECTURE.md
├── DEVLOG.md
├── BUILD_LOG.md
├── RETRO.md
├── TESTS.md
├── PRICING_SOURCES.md
├── MODEL_TIERS.md
├── PROMPTS.md
├── GTM.md
├── UNIT_ECONOMICS.md
├── CUSTOMER_CONVERSATIONS.md
├── LANDING_COPY.md
├── METRICS.md
└── tokentrim-vercel/
    ├── api/
    │   └── gemini.js
    ├── src/
    │   ├── App.tsx
    │   ├── index.css
    │   └── main.tsx
    ├── package.json
    ├── index.html
    ├── vite.config.ts
    ├── tsconfig.json
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── vercel.json
    └── .gitignore
```

The application is intentionally documented in its current location. It has not been moved to new `frontend/`, `backend/`, or `database/` folders because the current code does not contain those separate systems.

## Data flow: plain English to report

1. The user writes a workload description in the AI intake panel.
2. The browser builds a Gemini request containing the description, an application-generated list of valid model IDs, an instruction prompt, and a JSON response schema.
3. The browser sends the request to `POST /api/gemini`.
4. `api/gemini.js` checks the HTTP method and whether `GEMINI_API_KEY` exists, then forwards the request to Google's `gemini-3-flash-preview` generate-content endpoint.
5. The frontend reads the first candidate's text, parses the JSON, and passes it to `validateExtractedPayload`.
6. The validator rejects an empty or malformed top-level payload, limits the number of workload lines to ten, uses known model/task/quality options, trims labels, clamps numeric fields, and records inferred fields.
7. The extracted workloads are displayed for user review and editing. The user can also use the manual editor if AI extraction fails.
8. Workload data is held in React state and persisted to browser `localStorage`.
9. `generateFullReport` runs deterministic calculations in the browser. The LLM is not used for token-cost arithmetic.
10. The share flow encodes a reduced set of workload fields into the URL hash. A visitor opening that URL decodes the fields and recalculates the report locally.

## Stack choices

- **React:** suitable for a stateful form, multiple workload rows, and separate calculator/report views.
- **TypeScript:** used for the app entry points and Vite configuration; the main application file currently uses several inferred or untyped values, so type coverage should be strengthened.
- **Vite:** keeps the frontend build and local development workflow straightforward.
- **Tailwind CSS:** utility classes are used directly in the application UI.
- **Recharts and Lucide React:** provide the current chart and icon components without a separate dashboard template.
- **Vercel function:** keeps the Gemini key on the server side. This is a narrow proxy, not a full backend.

## Deterministic cost calculation

For a workload line, the baseline is:

`monthly requests × average input tokens × input price / 1,000,000`

plus:

`monthly requests × average output tokens × output price / 1,000,000`.

The optimizer then applies the code's sequential levers: (1) cheapest model meeting the configured task rank, (2) cache-read savings on the selected model, (3) the configured batch-eligible share, (4) routing for eligible task types and non-frontier workloads, and (5) a flat 20% Meterline committed-capacity assumption. The sequence is intended to avoid counting caching against a model that was already replaced. The implementation and current assumptions are in `src/App.tsx`.

## Cost and latency controls: current state vs required hardening

Current client-side controls include a maximum of ten parsed workload lines, numeric clamps in the response normalizer, retries with 1/2/4-second delays, a UI session counter of 15 successful AI parses, and a displayed $5/day cap. These are not sufficient production controls: the counter and spend amount are in React state and reset on refresh; they can be bypassed by calling the API endpoint directly. The serverless function currently has no per-IP rate limit, maximum request-body size, persistent daily usage ledger, or hard spend cutoff.

Before public launch, enforce request limits and a daily budget in the serverless layer or an API gateway, validate the incoming body server-side, set an explicit input-size ceiling, record provider usage/cost, and return a clear 429/503 response when a limit is reached. Use a persistent store for the counters rather than browser state.

## What would change for 10,000 reports per day

The current client-side calculation is inexpensive, but the server-side intake and reporting system would need a different design. I would add an API gateway with per-IP and per-user limits, a durable usage ledger, server-side request validation, structured logs, and a queue for non-interactive enrichment. Reports would be stored in a database behind short-lived signed IDs rather than growing URL hashes. Repeated model/pricing metadata would be versioned and cached, while provider price updates would arrive through a controlled publishing job. The Gemini call would have explicit timeouts, concurrency limits, retry budgets, and a global daily spend breaker. Observability would track extraction success, latency percentiles, error rates, and cost per accepted report. This is a proposed scale design, not functionality implemented in this repository.
