# TokenTrim by Meterline

TokenTrim is a React and TypeScript web app for estimating LLM API spend across a workload and comparing cost-reduction options. It currently contains a deterministic cost calculator, a Gemini-powered plain-English workload parser, and a shareable report view; it is a prototype, not a billing integration or a production lead-management system.

> **Implementation status checked:** 2026-12-17. The public Vercel deployment is reachable without authentication. The screenshots below were captured from the deployed website in a real browser on 2026-12-17. The selected High-Spend preset is sample data; all displayed savings are estimates from a static model catalogue, not audited customer billing or verified savings. The share flow currently uses a URL hash and does not persist reports or export a PDF.

## What the app currently does

- Provides 17 model entries across OpenAI, Anthropic, Google, Mistral, DeepSeek, and Groq-hosted open-weight models. DeepSeek currently exposes two supported API models; Groq's third entry is labelled preview-only.
- Lets a user enter multiple workloads manually or describe them in plain English.
- Sends plain-English extraction requests through the Vercel function at `/api/gemini`; the server reads `GEMINI_API_KEY` and requires the Upstash Redis environment variables for persistent request limits.
- Validates request shape and bounds on the server, restricts the Gemini response size, then validates and normalizes parsed workload fields in the browser before showing them for review.
- Calculates estimated monthly costs and sequential savings from model selection, prompt caching, batch eligibility, routing, and an assumed Meterline committed-capacity discount.
- Persists editable workloads in browser `localStorage`.
- Creates a public report URL by putting a reduced workload payload in the URL hash. The email, company name, role, and spend band are not put in that payload.

The pricing and model catalogue are static source-code data. The 17-entry catalogue was refreshed against official provider pages on 2026-12-17; provider rates, model availability, context thresholds, and tokenizer behaviour can still change. The calculator remains an estimate: it does not include every context tier, cache-write/storage cost, or provider-specific billing modifier. See [PRICING_SOURCES.md](PRICING_SOURCES.md) and [MODEL_TIERS.md](MODEL_TIERS.md).

## Screenshots and demo

These are real browser screenshots of the deployed TokenTrim website, captured after the current catalogue and accessibility updates on 2026-12-17. The workload/results views use the built-in High-Spend sample preset. Dollar amounts and savings percentages are illustrative because they are based on sample workloads and simplified pricing assumptions, not verified customer billing.

### Workload input

![TokenTrim workload input screen](docs/screenshots/workload-input.webp)

### Results dashboard

![TokenTrim deterministic savings dashboard](docs/screenshots/results-dashboard.webp)

### Shareable report modal

![TokenTrim shareable report modal captured from production](docs/screenshots/shareable-report.webp)

> **Current implementation note:** This screenshot shows the actual share modal in the deployed app. The URL contains a reduced workload payload in its hash; there is no database-backed report record, server-generated Open Graph image, or PDF export.

### Demo video

[Watch the TokenTrim demo video on Google Drive](https://drive.google.com/file/d/1Hz7KJSkUU0uzui21rr3lXTNJ3CxeIPJL/view?usp=drive_link)

For reviewer access, set the Google Drive file's General access to **Anyone with the link — Viewer**. The Drive link was not independently verified as anonymously accessible at the time of this update.

## Tech stack

- React 18 and TypeScript
- Vite 5
- Tailwind CSS 3
- Recharts for the savings chart
- Lucide React for icons
- Vercel serverless function for the Gemini API proxy
- Browser `localStorage` and URL hash for local workload persistence and shareable report data

The application source is currently in the `tokentrim-vercel/` subdirectory.

## Run locally

Requirements: Node.js and npm.

```bash
git clone https://github.com/Mrunal-dev05/tokentrim-vercel-project.git
cd tokentrim-vercel-project/tokentrim-vercel
npm install
npm run dev
```

Vite prints the local development URL in the terminal. The Vite development server serves the frontend; it does not itself run the Vercel function in `api/gemini.js`. To exercise the AI route locally, use `vercel dev` and configure all three server-only environment variables listed below. Without them, manual workload entry and deterministic calculations still work.

### Build

```bash
npm run build
npm run preview
```

The build script runs `tsc -b` followed by `vite build`.

## Environment variables

Configure these server-only variables in the Vercel project settings for the `tokentrim-vercel` root directory:

```env
GEMINI_API_KEY=your_private_gemini_api_key
UPSTASH_REDIS_REST_URL=https://your-upstash-redis-rest-endpoint
UPSTASH_REDIS_REST_TOKEN=your_private_upstash_rest_token
```

The Redis database is required for persistent per-IP and daily request counters. The serverless route fails closed with HTTP 503 if either Gemini or Redis is not configured. The current connected Vercel project was checked on 2026-12-17 and had no environment variables configured, so AI intake is not live until you add these values. Manual entry and deterministic calculation remain available. Never commit secrets or expose them through a browser `VITE_*` variable.

## Deployment

The repository's application directory is `tokentrim-vercel/`. When importing the repository into Vercel, set the project Root Directory to `tokentrim-vercel`, use the Vite preset, build command `npm run build`, and output directory `dist`. Add `GEMINI_API_KEY` as a server-side environment variable if AI intake is required.

**Live deployment URL:** https://tokentrim-vercel-project.vercel.app

The currently deployed project is connected to this public repository. Configure the three environment variables above before describing Gemini intake as operational.

## Decisions and trade-offs

1. **React + TypeScript + Vite:** this keeps the UI component-based and provides a fast local development/build loop. The trade-off is that server-side functionality is limited to a Vercel function rather than a full application server.
2. **Deterministic cost calculations:** the LLM is used only to turn a natural-language description into structured workload input. Cost arithmetic and optimization are regular application code, which makes the calculation path inspectable. The trade-off is that the current hand-maintained model ranks and rates require regular human updates.
3. **Browser localStorage:** this preserves workload form state without requiring an account or database. The trade-off is that data is tied to one browser and is not synchronized across devices.
4. **URL-hash sharing:** this avoids a database for the current prototype and excludes contact fields from the encoded payload. The trade-off is that workload details are visible to anyone who receives the URL, the URL can become long, and there is no server-side report record.
5. **Gemini behind a guarded serverless proxy:** the provider key stays server-side; requests are size/schema checked, output is capped at 900 tokens, per-IP traffic is limited to 15 requests/hour, and a shared daily counter reserves $0.02 per accepted request up to 250 requests/day. The trade-off is that this is a conservative request-reservation ceiling, not a provider-usage billing ledger; pricing and limits must be rechecked when the model or prompt bounds change. The guard requires Upstash Redis and fails closed when that service is unavailable.

## Tests and CI

Run checks from the application directory. The current suite contains 20 automated tests across the deterministic cost engine, intake validation, request bounds, rate-limit keys, and daily reservation arithmetic:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

GitHub Actions runs these checks for pushes and pull requests targeting `main`. Tests cover the deterministic cost engine and intake normalization, not browser interactions or live API behavior.

## Latest quality checks (2026-12-17)

- GitHub Actions on `main`: lint, TypeScript type-check, 20 automated tests, and production build — passed.
- Local production build: initial JavaScript bundle 205.06 kB minified (61.21 kB gzip); charts are lazy-loaded in a separate 399.23 kB chunk (109.35 kB gzip).
- Lighthouse mobile on the deployed URL: Performance **100**, Accessibility **100**, Best Practices **100**.
- Browser smoke test: HTTP 200, no page/console errors, results chart and share modal open, 390px viewport has no horizontal overflow.

Lighthouse is a point-in-time lab result, not a guarantee across devices, networks, or later deployments. The test used a sample workload; the estimated savings are not verified customer results.

## Known limitations

- The model catalogue is static. Its 17 entries were refreshed against official provider documentation on 2026-12-17, but prices and availability change and should be re-checked before any purchasing decision. DeepSeek currently has only two supported API model IDs in its published API catalogue; Groq's third entry is a preview model.
- The server guard is implemented, but the connected Vercel project currently has no `GEMINI_API_KEY`, `UPSTASH_REDIS_REST_URL`, or `UPSTASH_REDIS_REST_TOKEN` configured. AI requests therefore fail closed until these are added.
- The guard uses a fixed $0.02 reservation per successful request, with 250 daily requests and 15 requests/hour/IP. It is not an exact token-usage ledger or a guarantee against upstream pricing changes; the model, prices, and request limits must be reviewed together.
- No database is connected. Lead details are not saved, transactional email is not sent, and price-drop alerts are not subscribed.
- The public report is encoded in the URL hash. It is not a database-backed report with a server-generated Open Graph image. The visible social-card area is a preview in the app.
- Automated cost-engine and intake-validation tests run with Node's built-in test runner; GitHub Actions runs lint, type-check, tests, and the production build. See [TESTS.md](TESTS.md).
- No licence file has been added.

See [ARCHITECTURE.md](ARCHITECTURE.md), [TESTS.md](TESTS.md), and [BUILD_LOG.md](BUILD_LOG.md) for the implementation details and remaining work.
