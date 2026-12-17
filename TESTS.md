# Tests

## Automated suite

The model catalogue, deterministic cost engine, and intake normalizer are implemented in `tokentrim-vercel/src/lib/costEngine.js`. The React application imports these same functions. The Node built-in test runner tests the shared cost engine in `tokentrim-vercel/tests/costEngine.test.mjs` and the server-side request guards in `tokentrim-vercel/tests/api-security.test.mjs`.

Run from the application directory:

```bash
cd tokentrim-vercel
npm test
```

The suite contains 20 automated tests:

| Test | Coverage |
|---|---|
| Baseline token arithmetic | Input and output cost per million tokens |
| Quality floor | Recommendation respects the minimum task rank |
| Cache after downgrade | Cache savings use the selected model's cache rate |
| Batch sequence | Batch applies to eligible post-cache spend |
| Frontier routing guard | Frontier-only workloads receive no routing savings |
| Task routing guard | Code generation is excluded from the routing lever |
| No double-counting | Sequential lever attribution equals total cost reduction |
| Report aggregation | Line totals, annualized savings, and report status |
| Invalid intake rejection | Missing, empty, and malformed workload payloads |
| Intake normalization | Unknown values, numeric bounds, label length, inferred fields |
| Workload count cap | At most ten workload lines are normalized |
| Server request allow-list | Accepts only bounded workload text and a supported JSON response schema |
| Forced generation limits | Server overrides client-supplied output tokens, temperature, and response mode |
| Description length cap | Rejects descriptions over 1,500 characters |
| Schema and prompt caps | Rejects malformed schemas and oversized system prompts |
| Per-IP window keys | Keeps requests in a stable one-hour UTC-based window |
| Daily budget expiry | Resets the shared budget counter after UTC midnight |
| Daily reserve arithmetic | 250 accepted requests × $0.02 reserve equals a $5 nominal daily request budget |
| Model catalogue coverage | Confirms 17 entries across all six assignment providers |
| Availability guard | Confirms DeepSeek has only two official API models and Groq Qwen is marked preview |

## Project checks

Run these commands from `tokentrim-vercel/`:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

The lint command is a small repository-specific source-hygiene check for accidental `debugger` statements and `console.log` calls. It is not a replacement for a full ESLint ruleset. Type-checking runs `tsc -b`; the production build runs type-checking and Vite.

## Continuous integration

`.github/workflows/ci.yml` runs lint, type-check, tests, and the production build for pushes and pull requests targeting `main`. Confirm the latest workflow run is green in GitHub Actions before submission.

## Coverage gaps

The tests cover the deterministic cost engine, client intake normalization, and pure server request-guard helpers. They do not exercise a live Upstash database, concurrent Redis calls, the deployed Vercel function, a live Gemini key, browser interactions, or end-to-end report sharing. The suite makes no live provider requests. The deployed endpoint must be smoke-tested after the owner configures its secrets.
