export const MAX_DESCRIPTION_CHARS = 1500;
export const MAX_SYSTEM_PROMPT_CHARS = 9000;
export const MAX_SCHEMA_CHARS = 7000;
export const MAX_BODY_BYTES = 24_000;
export const MAX_OUTPUT_TOKENS = 900;

// Conservative reservation: 250 calls/day × $0.02 reserved per call = $5/day.
// The fixed reserve allows a safety margin over the bounded prompt/output size at the
// documented Gemini 3 Flash Preview standard rates. Re-check prices whenever these change.
export const MAX_DAILY_REQUESTS = 250;
export const RESERVED_USD_PER_REQUEST = 0.02;
export const MAX_REQUESTS_PER_IP_PER_HOUR = 15;

export function buildSafeGeminiPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;

  let bodyBytes;
  try {
    bodyBytes = Buffer.byteLength(JSON.stringify(body), 'utf8');
  } catch {
    return null;
  }
  if (bodyBytes > MAX_BODY_BYTES) return null;

  const description = body.contents?.[0]?.parts?.[0]?.text;
  const systemPrompt = body.systemInstruction?.parts?.[0]?.text;
  const responseSchema = body.generationConfig?.responseSchema;

  if (typeof description !== 'string' || description.trim().length === 0) return null;
  if (description.length > MAX_DESCRIPTION_CHARS) return null;
  if (typeof systemPrompt !== 'string' || systemPrompt.trim().length === 0) return null;
  if (systemPrompt.length > MAX_SYSTEM_PROMPT_CHARS) return null;
  if (!responseSchema || typeof responseSchema !== 'object' || responseSchema.type !== 'OBJECT') return null;
  if (!responseSchema.properties?.lines || responseSchema.properties.lines.type !== 'ARRAY') return null;

  let schemaBytes;
  try {
    schemaBytes = Buffer.byteLength(JSON.stringify(responseSchema), 'utf8');
  } catch {
    return null;
  }
  if (schemaBytes > MAX_SCHEMA_CHARS) return null;

  // Ignore all client-supplied generation settings. The server fixes output size and JSON mode.
  return {
    contents: [{ parts: [{ text: description.trim() }] }],
    systemInstruction: { parts: [{ text: systemPrompt }] },
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema,
      temperature: 0,
      maxOutputTokens: MAX_OUTPUT_TOKENS
    }
  };
}

export function buildRateLimitKeys(ipHash, now = Date.now()) {
  const date = new Date(now).toISOString().slice(0, 10);
  const hourWindow = Math.floor(now / 3_600_000);
  return {
    ipKey: `tokentrim:v1:ip:${hourWindow}:${ipHash}`,
    dailyKey: `tokentrim:v1:daily:${date}`
  };
}

export function secondsUntilUtcMidnight(now = Date.now()) {
  const date = new Date(now);
  const nextMidnight = Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate() + 1
  );
  return Math.max(60, Math.ceil((nextMidnight - now) / 1000) + 60);
}
