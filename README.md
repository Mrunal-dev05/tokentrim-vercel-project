# TokenTrim — LLM API Cost Optimizer

TokenTrim is a web application focused on making LLM API usage and cost easier to understand. It explores a cleaner workflow for reviewing token-related inputs, estimating API spend, and working with AI-assisted data extraction.

> **Status:** Work in progress. The feature set, supported providers, and pricing coverage should be verified against the current implementation before relying on estimates.

## Why TokenTrim?

Using LLM APIs often means comparing models, understanding input and output token usage, and translating pricing into an estimated cost. TokenTrim is intended to make that process more approachable through a focused interface.

## Project goals

- Make token usage and API cost easier to inspect.
- Help users understand the relationship between input/output tokens and estimated spend.
- Present cost information in a clear, developer-friendly interface.
- Explore AI-assisted extraction of structured information.

## Tech stack

The project scaffold is based on:

- **React** — component-based UI
- **TypeScript** — typed application code
- **Vite** — development server and build tooling
- **Tailwind CSS** — utility-first styling
- **Gemini API** — AI-assisted extraction, where configured

The stack and integrations may evolve as development continues.

## Run locally

### Requirements

- Node.js (LTS recommended)
- npm
- A Gemini API key if the AI-assisted functionality is enabled

### 1. Clone the repository

```bash
git clone https://github.com/Mrunal-dev05/tokentrim.git
cd tokentrim
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

If the backend integration requires a Gemini key, add it to your local environment using the variable name expected by the server-side code. For example:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Do not commit real API keys. Keep local environment files out of Git and configure production secrets in your hosting provider's environment settings.

### 4. Start the development server

```bash
npm run dev
```

Open the local URL printed in the terminal (Vite commonly uses `http://localhost:5173`).

### 5. Build for production

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

## Deployment

The frontend is intended to be deployable on Vercel:

1. Import the GitHub repository into Vercel.
2. Select the Vite framework preset.
3. Use `npm run build` as the build command.
4. Use `dist` as the output directory.
5. Add any required environment variables in the Vercel project settings.
6. Deploy, then test the live application and any server-side API routes.

If Gemini requests are handled by a server-side route, ensure that route is compatible with the Vercel runtime. Never place a private API key in browser-exposed client code.

## Important notes

- Treat cost figures as estimates unless they are validated against the provider's current official pricing.
- Actual invoices can differ due to provider-specific billing rules, cached tokens, tools, discounts, taxes, and other usage.
- AI-generated or extracted values can be incorrect; review them before using them.
- Provider and model coverage should be documented as it is implemented and tested.

## Contributing

Bug reports and improvement ideas are welcome. When opening an issue, include clear reproduction steps and relevant example inputs. Never include API keys, credentials, or private user data.

## License

No license has been added yet. Until a license is specified, the repository remains under the default copyright terms.
