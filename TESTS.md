# Tests

## Current automated test status

No automated test files or test runner are present in the committed application directory as of 2026-12-17. `package.json` currently defines only:

- `npm run dev`
- `npm run build`
- `npm run preview`

The build command runs `tsc -b && vite build`. This is a TypeScript/build check, not an automated unit or integration test suite. Therefore the assignment's minimum of eight automated tests is **not yet satisfied**.

## Manual smoke checks to perform

These are suggested manual checks, not automated tests and not claimed as already passed:

1. Load the application and confirm the initial workload rows render.
2. Add, edit, and remove workload lines; confirm at least one line must remain.
3. Change model, task type, quality requirement, request volume, token counts, repeated-prefix share, and batch-eligible share.
4. Refresh the page and confirm editable workloads restore from localStorage.
5. Load each quick preset and confirm the result summary recalculates.
6. Submit a plain-English description with Gemini configured; confirm extracted values and inferred-field labels appear for review.
7. Submit an invalid or unavailable AI request; confirm the manual editor remains usable and an error message is shown.
8. Generate a share URL; confirm email, company, role, and spend band are absent from the encoded workload payload.
9. Open a generated share URL in a fresh browser session and check that the public report is reconstructed.
10. Run `npm run build` from `tokentrim-vercel/` and confirm TypeScript and Vite complete successfully.

## Automated coverage to add

Before the assignment can be considered test-complete, add a test runner and implement at least eight executable tests. A reasonable initial set is:

### Cost engine (at least five tests)

- Baseline input and output token cost is calculated correctly per million tokens.
- Model downgrade chooses the cheapest candidate meeting the minimum task rank.
- Caching savings are calculated on the recommended model after downgrade, not on the replaced model.
- Batch savings apply only to the delay-tolerant share of the post-cache spend.
- Routing is disabled for frontier-only workloads and unsupported task types.
- The final committed-capacity lever is calculated from post-optimization spend, not from baseline spend.

### Intake validation (at least two tests)

- Empty, missing, or non-array `lines` payloads are rejected.
- Unknown model, task, and quality values are normalized safely, numeric values are clamped, labels are limited, and no more than ten lines are accepted.

These are proposed test cases, not existing test results. Once implemented, replace this section with the exact test filenames, coverage, run command, and observed result.
