import { createHash } from 'node:crypto';
import {
  buildSafeGeminiPayload,
  buildRateLimitKeys,
  secondsUntilUtcMidnight,
  MAX_DAILY_REQUESTS,
  MAX_REQUESTS_PER_IP_PER_HOUR,
  RESERVED_USD_PER_REQUEST
} from '../src/lib/apiSecurity.js';

const GEMINI_MODEL = 'gemini-3-flash-preview';
const REDIS_TIMEOUT_MS = 4_000;
const GEMINI_TIMEOUT_MS = 15_000;

function json(res, status, payload) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json(payload);
}

function getClientIp(req) {
  const realIp = req.headers['x-real-ip'];
  const forwarded = req.headers['x-forwarded-for'];
  const candidate = (typeof realIp === 'string' && realIp.trim())
    ? realIp.trim()
    : (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '');
  return candidate || 'unknown';
}

async function redisCommand(command) {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!redisUrl || !redisToken) {
    throw new Error('Persistent AI budget protection is not configured.');
  }

  const parsedUrl = new URL(redisUrl);
  if (parsedUrl.protocol !== 'https:') {
    throw new Error('The Redis REST endpoint must use HTTPS.');
  }

  const response = await fetch(parsedUrl.toString(), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${redisToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(REDIS_TIMEOUT_MS)
  });

  const result = await response.json().catch(() => null);
  if (!response.ok || !result || result.error) {
    throw new Error('Persistent AI budget storage is unavailable.');
  }
  return result.result;
}

async function incrementWithExpiry(key, ttlSeconds) {
  const count = Number(await redisCommand(['INCR', key]));
  if (!Number.isFinite(count)) throw new Error('Invalid rate-limit counter response.');
  if (count === 1) await redisCommand(['EXPIRE', key, ttlSeconds]);
  return count;
}

async function reserveAiBudget(req) {
  const ip = getClientIp(req);
  const ipHash = createHash('sha256').update(ip).digest('hex').slice(0, 32);
  const keys = buildRateLimitKeys(ipHash, Date.now());

  const perIpCount = await incrementWithExpiry(keys.ipKey, 3_600);
  if (perIpCount > MAX_REQUESTS_PER_IP_PER_HOUR) {
    return { allowed: false, reason: 'ip_limit' };
  }

  const dailyCount = await incrementWithExpiry(keys.dailyKey, secondsUntilUtcMidnight());
  if (dailyCount > MAX_DAILY_REQUESTS) {
    return { allowed: false, reason: 'daily_budget' };
  }

  return {
    allowed: true,
    dailyCount,
    reservedUsd: Number((dailyCount * RESERVED_USD_PER_REQUEST).toFixed(2))
  };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return json(res, 405, { error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return json(res, 503, {
      error: 'AI intake is not configured. Add GEMINI_API_KEY in Vercel, then configure the persistent rate-limit store.'
    });
  }

  const safePayload = buildSafeGeminiPayload(req.body);
  if (!safePayload) {
    return json(res, 400, {
      error: 'Invalid intake request. Keep the description under 1,500 characters and use the supported JSON schema.'
    });
  }

  let reservation;
  try {
    reservation = await reserveAiBudget(req);
  } catch {
    // Fail closed: never call the paid provider when persistent limits cannot be checked.
    return json(res, 503, {
      error: 'AI intake is temporarily unavailable because its budget-protection service is not ready.'
    });
  }

  if (!reservation.allowed && reservation.reason === 'ip_limit') {
    res.setHeader('Retry-After', '3600');
    return json(res, 429, {
      error: `Hourly AI request limit reached (${MAX_REQUESTS_PER_IP_PER_HOUR} requests per IP). Please use the manual workload editor or try again later.`
    });
  }

  if (!reservation.allowed && reservation.reason === 'daily_budget') {
    res.setHeader('Retry-After', '3600');
    return json(res, 429, {
      error: 'The shared $5/day AI request budget has been reached. Manual workload entry remains available.'
    });
  }

  try {
    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify(safePayload),
        signal: AbortSignal.timeout(GEMINI_TIMEOUT_MS)
      }
    );

    const data = await upstream.json().catch(() => ({ error: { message: 'Invalid response from Gemini.' } }));
    return json(res, upstream.status, data);
  } catch (error) {
    if (error?.name === 'TimeoutError' || error?.name === 'AbortError') {
      return json(res, 504, { error: 'Gemini timed out. Please use the manual workload editor or retry later.' });
    }
    return json(res, 502, { error: 'Unable to reach Gemini right now. Please use the manual workload editor.' });
  }
}
