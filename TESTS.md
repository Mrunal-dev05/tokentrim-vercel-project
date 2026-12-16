# Tests

## Automated suite

The model catalogue, deterministic cost engine, and intake normalizer are implemented in `tokentrim-vercel/src/lib/costEngine.js`. The React application imports these same functions. The Node built-in test runner tests the shared implementation in `tokentrim-vercel/tests/costEngine.test.mjs`.

Run from the application directory:

```bash
cd tokentrim-vercel
npm test
```

The suite contains 11 automated tests:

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

The tests cover cost calculations and intake normalization. They do not yet cover React interactions, browser localStorage, URL-hash handling in a real browser, Vercel function behavior, abuse limits, or a live Gemini key. The automated suite makes no live provider requests.
