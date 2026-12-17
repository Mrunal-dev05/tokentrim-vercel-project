import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSafeGeminiPayload,
  buildRateLimitKeys,
  secondsUntilUtcMidnight,
  MAX_OUTPUT_TOKENS,
  MAX_DESCRIPTION_CHARS,
  MAX_DAILY_REQUESTS,
  RESERVED_USD_PER_REQUEST
} from '../src/lib/apiSecurity.js';

function validBody() {
  return {
    contents: [{ parts: [{ text: 'A support assistant with 10,000 monthly requests.' }] }],
    systemInstruction: { parts: [{ text: 'Extract workload data as JSON.' }] },
    generationConfig: {
      responseMimeType: 'text/plain',
      maxOutputTokens: 999999,
      temperature: 1,
      responseSchema: {
        type: 'OBJECT',
        properties: { lines: { type: 'ARRAY', items: { type: 'OBJECT' } } },
        required: ['lines']
      }
    },
    tools: [{ functionDeclarations: [{ name: 'unneeded' }] }]
  };
}

test('server accepts a valid intake and forces bounded JSON generation settings', () => {
  const safe = buildSafeGeminiPayload(validBody());
  assert.ok(safe);
  assert.equal(safe.generationConfig.responseMimeType, 'application/json');
  assert.equal(safe.generationConfig.maxOutputTokens, MAX_OUTPUT_TOKENS);
  assert.equal(safe.generationConfig.temperature, 0);
  assert.equal(safe.tools, undefined);
});

test('server rejects a plain-English description over the character limit', () => {
  const body = validBody();
  body.contents[0].parts[0].text = 'x'.repeat(MAX_DESCRIPTION_CHARS + 1);
  assert.equal(buildSafeGeminiPayload(body), null);
});

test('server rejects malformed or missing response schemas', () => {
  const body = validBody();
  body.generationConfig.responseSchema = { type: 'OBJECT', properties: {} };
  assert.equal(buildSafeGeminiPayload(body), null);
});

test('server rejects oversized client system prompts', () => {
  const body = validBody();
  body.systemInstruction.parts[0].text = 'x'.repeat(9001);
  assert.equal(buildSafeGeminiPayload(body), null);
});

test('rate-limit keys use a stable UTC day and a one-hour window', () => {
  const now = Date.UTC(2026, 11, 17, 12, 30, 0);
  const first = buildRateLimitKeys('ip-hash', now);
  const sameHour = buildRateLimitKeys('ip-hash', now + 20 * 60 * 1000);
  const nextHour = buildRateLimitKeys('ip-hash', now + 60 * 60 * 1000);
  const nextDay = buildRateLimitKeys('ip-hash', Date.UTC(2026, 11, 18, 0, 0, 0));
  assert.deepEqual(first, sameHour);
  assert.notEqual(first.ipKey, nextHour.ipKey);
  assert.notEqual(first.dailyKey, nextDay.dailyKey);
});

test('daily budget TTL expires after the next UTC midnight', () => {
  const now = Date.UTC(2026, 11, 17, 23, 59, 0);
  assert.equal(secondsUntilUtcMidnight(now), 120);
});


test('daily request reservations do not exceed the configured $5 budget', () => {
  assert.equal(MAX_DAILY_REQUESTS, 250);
  assert.equal(RESERVED_USD_PER_REQUEST, 0.02);
  assert.equal(Number((MAX_DAILY_REQUESTS * RESERVED_USD_PER_REQUEST).toFixed(2)), 5);
});
