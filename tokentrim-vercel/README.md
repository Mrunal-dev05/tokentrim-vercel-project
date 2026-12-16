# TokenTrim by Meterline

React + TypeScript + Vite application exported from Gemini Canvas and prepared for Vercel.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Deploy

Import this project into Vercel. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.

## Important functionality note

The current Gemini API helper in the exported source has an empty API key (`apiKey = ''`). The deterministic/manual cost optimizer can work without that key, but Gemini-powered plain-English extraction will fail until a secure server-side API endpoint and a private `GEMINI_API_KEY` environment variable are configured. Do not put a Gemini API key in frontend source or a `VITE_` variable.

The lead-capture form in the exported source currently generates a URL locally; it does not actually send email, save leads, or subscribe users to alerts. Do not treat its success message as a real email dispatch.
