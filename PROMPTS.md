# LLM Prompts and Output Schema

## Scope

The application uses Gemini only for converting a plain-English workload description into structured workload lines. The cost engine does not call the LLM; all cost calculations are deterministic code in `src/App.tsx`.

The frontend calls the local application route `/api/gemini`. The Vercel function requires `GEMINI_API_KEY`, `UPSTASH_REDIS_REST_URL`, and `UPSTASH_REDIS_REST_TOKEN`. It rejects unsupported request shapes and enforces input/body/schema limits before forwarding a request to `gemini-3-flash-preview`. If either provider credentials or the Redis guard are unavailable, the API fails closed.

## Current system prompt

The source builds the following prompt dynamically. `{{VALID_MODELS_LIST}}` is generated at runtime from all model IDs and display names in the application catalogue.

```text
You extract structured LLM workload specifications from plain English for a cost optimizer.
Valid modelIds: {{VALID_MODELS_LIST}}.
If the user omits exact numbers, provide sensible estimates and include the field name(s) in "inferredFields" (e.g. "avgInputTokens", "avgOutputTokens", "monthlyRequests", "repeatedPrefixShare", "batchEligibleShare", "qualityRequirement").
Defaults when omitted: avgInputTokens=800 (2200 for RAG/long system prompt), avgOutputTokens=250 (50 for classification), repeatedPrefixShare=0.6 if long system prompt mentioned else 0.1, batchEligibleShare=0.9 if nightly/async/offline job else 0.
```

## Current response schema

The request sets `responseMimeType: application/json` and asks Gemini to return this structured object:

```json
{
  "type": "OBJECT",
  "properties": {
    "lines": {
      "type": "ARRAY",
      "items": {
        "type": "OBJECT",
        "properties": {
          "label": { "type": "STRING" },
          "modelId": { "type": "STRING" },
          "monthlyRequests": { "type": "INTEGER" },
          "avgInputTokens": { "type": "INTEGER" },
          "avgOutputTokens": { "type": "INTEGER" },
          "taskType": {
            "type": "STRING",
            "enum": [
              "chat",
              "classification/extraction",
              "summarisation",
              "code generation",
              "RAG/Q&A",
              "agentic/multi-step"
            ]
          },
          "qualityRequirement": {
            "type": "STRING",
            "enum": [
              "must stay frontier",
              "good enough is fine",
              "cheapest that works"
            ]
          },
          "repeatedPrefixShare": { "type": "NUMBER" },
          "batchEligibleShare": { "type": "NUMBER" },
          "inferredFields": {
            "type": "ARRAY",
            "items": { "type": "STRING" }
          }
        },
        "required": [
          "label",
          "modelId",
          "monthlyRequests",
          "avgInputTokens",
          "avgOutputTokens",
          "taskType",
          "qualityRequirement",
          "repeatedPrefixShare",
          "batchEligibleShare",
          "inferredFields"
        ]
      }
    }
  },
  "required": ["lines"]
}
```

## Client-side normalization after the model response

The current `validateExtractedPayload` function:

- Requires a non-empty `lines` array.
- Processes no more than ten entries.
- Trims labels and limits them to 80 characters.
- Uses a known model ID, falling back to the first current catalogue model (GPT-6.3 Astra) when the model ID is unknown.
- Clamps monthly requests to 1–1,000,000,000.
- Clamps average input tokens to 1–2,000,000.
- Clamps average output tokens to 1–500,000.
- Uses a known task type, otherwise `chat`.
- Uses a known quality option, otherwise `good enough is fine`.
- Clamps repeated-prefix and batch-eligible shares to the 0–1 range.
- Keeps string values in `inferredFields`.

The retry delays are 1, 2, and 4 seconds, allowing up to four attempts for retryable failures. HTTP 400, 401, 403, 429, and 503 responses are surfaced without retrying. If extraction ultimately fails, the UI displays the server error and leaves the manual workload editor available.

The server fixes `responseMimeType` to `application/json`, `temperature` to 0, and `maxOutputTokens` to 900. It rejects descriptions over 1,500 characters, system prompts over 9,000 characters, response schemas over 7,000 characters, and serialized request bodies over 24,000 bytes. Upstash Redis stores a 15-request/hour/IP counter and a shared 250-request/day counter. Each accepted call reserves $0.02; this is a fixed call-reservation budget rather than exact provider usage reconciliation.

## Why the prompt is structured this way

The prompt supplies the valid model IDs and enum values so the model has a bounded set of choices rather than inventing provider/model names. It asks the model to identify inferred fields so users can review estimates instead of mistaking them for facts. The JSON schema makes the expected structure explicit. The application then normalizes the result before it enters the deterministic calculator.

## Known gaps

- The serverless proxy currently forwards `req.body` without independent schema validation.
- The endpoint does not currently enforce a request-body size limit, IP rate limit, or persistent $5/day spend cap.
- The frontend counter and spend display can be reset and are not security boundaries.
- The prompt defaults are heuristic estimates; the user must review and edit inferred values.
- Only the first candidate text is parsed. Additional candidate handling and richer provider error diagnostics are not implemented.
- The code does not record prompt versions or an evaluation set for extraction quality.

## Prompt evaluation cases to add

Use workload descriptions that omit token counts, describe multiple workloads, mix asynchronous and real-time work, mention a long repeated system prompt, use vague model names, contain ambiguous volume units, or describe a model not in the catalogue. Record whether the model returns valid lines, which fields are marked inferred, and whether user review can correct the result.
