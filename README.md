# TokenTrim by Meterline

TokenTrim is a React and TypeScript web app for estimating LLM API spend across a workload and comparing cost-reduction options. It currently contains a deterministic cost calculator, a Gemini-powered plain-English workload parser, and a shareable report view; it is a prototype, not a billing integration or a production lead-management system.

> **Implementation status checked:** 2026-12-17. The public Vercel deployment is reachable without authentication. The screenshots below were captured from the deployed website in a real browser on 2026-12-17. The selected High-Spend preset is sample data; all displayed savings are estimates from a static model catalogue, not audited customer billing or verified savings. The share flow currently uses a URL hash and does not persist reports or export a PDF.

## What the app currently does

- Provides 18 hard-coded model entries grouped across OpenAI, Anthropic, Google, Mistral, DeepSeek, and Groq-hosted Llama.
- Lets a user enter multiple workloads manually or describe them in plain English.
- Sends plain-English extraction requests through the Vercel function at `/api/gemini`; the API key is read from the server-side `GEMINI_API_KEY` environment variable.
- Validates and normalizes the parsed workload fields in the browser before showing them for review.
- Calculates estimated monthly costs and sequential savings from model selection, prompt caching, batch eligibility, routing, and an assumed Meterline committed-capacity discount.
- Persists editable workloads in browser `localStorage`.
- Creates a public report URL by putting a reduced workload payload in the URL hash. The email, company name, role, and spend band are not put in that payload.

The pricing and model catalogue are static source-code data. They need a freshness and availability audit before the savings estimates should be used for purchasing decisions. See [PRICING_SOURCES.md](PRICING_SOURCES.md).

## Screenshots and demo

These are real browser screenshots of the deployed TokenTrim website, captured on 2026-12-17. The workload/results views use the built-in High-Spend sample preset. Dollar amounts and savings percentages are illustrative because the model catalogue still requires a complete current-pricing and availability refresh.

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

Vite prints the local development URL in the terminal. The Vite development server serves the frontend; it does not itself run the Vercel function in `api/gemini.js`. To exercise that function locally, use a Vercel development environment and configure `GEMINI_API_KEY` there.

### Build

```bash
npm run build
npm run preview
```

The build script runs `tsc -b` followed by `vite build`.

## Environment variables

Configure this variable in the Vercel project settings for the `tokentrim-vercel` root directory:

```env
GEMINI_API_KEY=your_private_gemini_api_key
```

Do not add a real key to the repository or to a browser-exposed `VITE_*` variable. The serverless function reads `process.env.GEMINI_API_KEY`.

## Deployment

The repository's application directory is `tokentrim-vercel/`. When importing the repository into Vercel, set the project Root Directory to `tokentrim-vercel`, use the Vite preset, build command `npm run build`, and output directory `dist`. Add `GEMINI_API_KEY` as a server-side environment variable if AI intake is required.

**Live deployment URL:** https://tokentrim-vercel-project.vercel.app

## Decisions and trade-offs

1. **React + TypeScript + Vite:** this keeps the UI component-based and provides a fast local development/build loop. The trade-off is that server-side functionality is limited to a Vercel function rather than a full application server.
2. **Deterministic cost calculations:** the LLM is used only to turn a natural-language description into structured workload input. Cost arithmetic and optimization are regular application code, which makes the calculation path inspectable. The trade-off is that the current hand-maintained model ranks and rates require regular human updates.
3. **Browser localStorage:** this preserves workload form state without requiring an account or database. The trade-off is that data is tied to one browser and is not synchronized across devices.
4. **URL-hash sharing:** this avoids a database for the current prototype and excludes contact fields from the encoded payload. The trade-off is that workload details are visible to anyone who receives the URL, the URL can become long, and there is no server-side report record.
5. **Gemini behind a serverless proxy:** the provider key is kept out of the client bundle. The trade-off is that the current proxy does not yet enforce a persistent daily spend cap, request rate limit, or input-size limit; the UI's displayed cap is not a server-side security control.

## Tests and CI

Run checks from the application directory:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

GitHub Actions runs these checks for pushes and pull requests targeting `main`. Tests cover the deterministic cost engine and intake normalization, not browser interactions or live API behavior.

## Known limitations

- The model catalogue and prices are static and several entries are stale or deprecated according to current provider documentation.
- The frontend's `$5/day` AI cap and per-session request counter are React state. They reset with the page and are not enforced by the serverless function.
- The Gemini proxy forwards the request body and has no persistent usage ledger, IP-based rate limit, or hard server-side budget guard.
- No database is connected. Lead details are not saved, transactional email is not sent, and price-drop alerts are not subscribed.
- The public report is encoded in the URL hash. It is not a database-backed report with a server-generated Open Graph image. The visible social-card area is a preview in the app.
- Automated cost-engine and intake-validation tests run with Node's built-in test runner; GitHub Actions runs lint, type-check, tests, and the production build. See [TESTS.md](TESTS.md).
- No licence file has been added.

See [ARCHITECTURE.md](ARCHITECTURE.md), [TESTS.md](TESTS.md), and [BUILD_LOG.md](BUILD_LOG.md) for the implementation details and remaining work.
