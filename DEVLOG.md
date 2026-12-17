# Development Log

This log is reconstructed from GitHub commit metadata and repository changes. Commit timestamps shown in UTC have been converted to India Standard Time (IST). It records visible repository work only and does not infer personal hours.

## 2026-12-17 (IST) — Initial application commit

- Commit: `3a9cab575a5c70e70d2a79991542c5880e90c8ab`
- Message: `Initial TokenTrim deployment`
- Change: added the React/Vite app under `tokentrim-vercel/`, including application source, package files, Vercel configuration, and the Gemini API function.
- Timestamp: 2026-12-16 18:31:10 UTC / 2026-12-17 00:01:10 IST.

## 2026-12-17 (IST) — Root README and assignment documentation

- Commits: `6f490a3b1a013cdcc009e11ec494454718b0ef98`, `9493a52dddac4174c299494d57050e0bba3fdf15`
- Changes: added the root README and the 13 other assignment Markdown files. The README was then rewritten to describe the checked application and limitations.
- Timestamp range: 00:27–00:32 IST.

## 2026-12-17 (IST) — Cost engine extraction, tests, and CI

- Commits: `84e7ce633c`, `55106e9d40`, `ddee74ccf7`, `7d000ca229`, `964a87f790`, `939614343f`, `71ca17653e`, `f4f5f20940`, `be614ec868`, `c1eba3cfc4`, `3b19fd70af`, `f3e2461ebc`, `4f7399ba44`
- Changes: separated the deterministic model catalogue, cost engine, and intake normalizer into `src/lib/costEngine.js`; added 11 Node test cases; added project source-hygiene, type-check, and test scripts; added a GitHub Actions workflow; expanded GTM, unit economics, metrics, and test documentation; fixed missing imports for the workload presets.
- Verification: the CI run for commit `4f7399ba44b08b650f263771206ec1238e4b87db` completed lint, type-check, tests, and production build successfully.
- Timestamp range: approximately 00:41–00:42 IST.

## 2026-12-17 (IST) — Live verification, screenshots, and server-side AI guard

- Changes: captured the actual deployed workload form, deterministic results page, and share modal with a browser; replaced the broken screenshot binaries and updated README disclosures.
- Changes: added request/body/schema validation, output-token bounds, an Upstash-backed per-IP/hour limit, and a shared daily request-reservation counter. The route fails closed when required secrets are missing.
- Changes: refreshed the static model catalogue to 17 current provider entries and replaced retired IDs/rates with official 2026-12-17 rate-card values. DeepSeek's two-model API catalogue and Groq's preview-only Qwen entry are explicitly documented.
- Tests: expanded the suite to 20 tests covering cost arithmetic, intake normalization, bounded server requests, rate-limit key windows, daily reset, $5 reservation arithmetic, and model-catalogue availability.
- Verification: local clone passed lint, type-check, all 20 tests, and production build. Vite still reports a large JavaScript chunk warning.
- Limitation: the Vercel project environment-variable list was empty at audit time; Gemini and Upstash are not configured. Browser screenshots show the manual/sample path, not a live Gemini extraction.

## 2026-12-17 (IST) — Accessibility and performance audit

- Changes: added explicit accessible names for all workload controls and increased the primary calculate button's text contrast.
- Verification: Lighthouse mobile on the production URL scored 100 Performance / 100 Accessibility / 100 Best Practices. Browser smoke check returned HTTP 200, no JavaScript console/page errors, and no horizontal overflow at 390px.
- Performance: chart library was moved to a lazy-loaded component; initial JS bundle measured 205.06 kB minified (61.21 kB gzip); chart chunk 399.23 kB (109.35 kB gzip).
- Verification: latest GitHub Actions run on `f7f4508925ce5916a9e1b1095d649ecc921870c9` passed lint, type-check, 20 tests, and production build.

## Timeline qualification

The visible Git history covers **one IST calendar date: 2026-12-17**. It does not prove work across five or six distinct days, nor does it establish hours spent. The assignment's multi-day Git-history criterion is not met by the visible commits. Add any earlier local work only if it is supported by genuine contemporaneous records; do not backdate or fabricate commits.
