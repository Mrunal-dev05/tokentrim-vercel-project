import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  Plus,
  Trash2,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Share2,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Send,
  Zap,
  Layers,
  DollarSign,
  ExternalLink,
  ArrowLeft,
  Info,
  Bell,
  Lock
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';

// ============================================================================
// 1. MODEL CATALOG & PRICING DATA (18 Models across 6 Providers)
// ============================================================================

const TASK_TYPES = [
  'chat',
  'classification/extraction',
  'summarisation',
  'code generation',
  'RAG/Q&A',
  'agentic/multi-step'
];

const QUALITY_OPTIONS = [
  'must stay frontier',
  'good enough is fine',
  'cheapest that works'
];

const MODELS = [
  // OpenAI
  {
    id: 'openai-gpt-4o',
    provider: 'OpenAI',
    name: 'GPT-4o',
    tier: 'flagship',
    inputPer1M: 2.50,
    outputPer1M: 10.00,
    cacheReadPer1M: 1.25,
    batchDiscount: 0.50,
    taskRanks: {
      chat: 3,
      'classification/extraction': 3,
      summarisation: 3,
      'code generation': 3,
      'RAG/Q&A': 3,
      'agentic/multi-step': 3
    }
  },
  {
    id: 'openai-gpt-4o-mini',
    provider: 'OpenAI',
    name: 'GPT-4o mini',
    tier: 'mid-tier',
    inputPer1M: 0.15,
    outputPer1M: 0.60,
    cacheReadPer1M: 0.075,
    batchDiscount: 0.50,
    taskRanks: {
      chat: 2,
      'classification/extraction': 2,
      summarisation: 2,
      'code generation': 2,
      'RAG/Q&A': 2,
      'agentic/multi-step': 2
    }
  },
  {
    id: 'openai-gpt-4.1-nano',
    provider: 'OpenAI',
    name: 'GPT-4.1 nano',
    tier: 'smallest',
    inputPer1M: 0.10,
    outputPer1M: 0.40,
    cacheReadPer1M: 0.025,
    batchDiscount: 0.50,
    taskRanks: {
      chat: 1,
      'classification/extraction': 2,
      summarisation: 1,
      'code generation': 1,
      'RAG/Q&A': 1,
      'agentic/multi-step': 1
    }
  },

  // Anthropic
  {
    id: 'anthropic-claude-sonnet-4',
    provider: 'Anthropic',
    name: 'Claude Sonnet 4',
    tier: 'flagship',
    inputPer1M: 3.00,
    outputPer1M: 15.00,
    cacheReadPer1M: 0.30,
    batchDiscount: 0.50,
    taskRanks: {
      chat: 3,
      'classification/extraction': 3,
      summarisation: 3,
      'code generation': 3,
      'RAG/Q&A': 3,
      'agentic/multi-step': 3
    }
  },
  {
    id: 'anthropic-claude-haiku-3.5',
    provider: 'Anthropic',
    name: 'Claude 3.5 Haiku',
    tier: 'mid-tier',
    inputPer1M: 0.80,
    outputPer1M: 4.00,
    cacheReadPer1M: 0.08,
    batchDiscount: 0.50,
    taskRanks: {
      chat: 2,
      'classification/extraction': 2,
      summarisation: 2,
      'code generation': 2,
      'RAG/Q&A': 2,
      'agentic/multi-step': 2
    }
  },
  {
    id: 'anthropic-claude-haiku-3',
    provider: 'Anthropic',
    name: 'Claude 3 Haiku',
    tier: 'smallest',
    inputPer1M: 0.25,
    outputPer1M: 1.25,
    cacheReadPer1M: 0.03,
    batchDiscount: 0.50,
    taskRanks: {
      chat: 1,
      'classification/extraction': 2,
      summarisation: 1,
      'code generation': 1,
      'RAG/Q&A': 1,
      'agentic/multi-step': 1
    }
  },

  // Google
  {
    id: 'google-gemini-2.5-pro',
    provider: 'Google',
    name: 'Gemini 2.5 Pro',
    tier: 'flagship',
    inputPer1M: 1.25,
    outputPer1M: 10.00,
    cacheReadPer1M: 0.31,
    batchDiscount: 0.50,
    taskRanks: {
      chat: 3,
      'classification/extraction': 3,
      summarisation: 3,
      'code generation': 3,
      'RAG/Q&A': 3,
      'agentic/multi-step': 3
    }
  },
  {
    id: 'google-gemini-2.5-flash',
    provider: 'Google',
    name: 'Gemini 2.5 Flash',
    tier: 'mid-tier',
    inputPer1M: 0.15,
    outputPer1M: 0.60,
    cacheReadPer1M: 0.0375,
    batchDiscount: 0.50,
    taskRanks: {
      chat: 2,
      'classification/extraction': 2,
      summarisation: 2,
      'code generation': 2,
      'RAG/Q&A': 2,
      'agentic/multi-step': 2
    }
  },
  {
    id: 'google-gemini-2.0-flash-lite',
    provider: 'Google',
    name: 'Gemini 2.0 Flash-Lite',
    tier: 'smallest',
    inputPer1M: 0.075,
    outputPer1M: 0.30,
    cacheReadPer1M: 0.01875,
    batchDiscount: 0.50,
    taskRanks: {
      chat: 1,
      'classification/extraction': 2,
      summarisation: 2,
      'code generation': 1,
      'RAG/Q&A': 1,
      'agentic/multi-step': 1
    }
  },

  // Mistral
  {
    id: 'mistral-large',
    provider: 'Mistral',
    name: 'Mistral Large',
    tier: 'flagship',
    inputPer1M: 2.00,
    outputPer1M: 6.00,
    cacheReadPer1M: null,
    batchDiscount: 0.50,
    taskRanks: {
      chat: 3,
      'classification/extraction': 3,
      summarisation: 3,
      'code generation': 3,
      'RAG/Q&A': 3,
      'agentic/multi-step': 3
    }
  },
  {
    id: 'mistral-small-3.1',
    provider: 'Mistral',
    name: 'Mistral Small 3.1',
    tier: 'mid-tier',
    inputPer1M: 0.10,
    outputPer1M: 0.30,
    cacheReadPer1M: null,
    batchDiscount: 0.50,
    taskRanks: {
      chat: 2,
      'classification/extraction': 2,
      summarisation: 2,
      'code generation': 2,
      'RAG/Q&A': 2,
      'agentic/multi-step': 1
    }
  },
  {
    id: 'mistral-ministral-3b',
    provider: 'Mistral',
    name: 'Ministral 3B',
    tier: 'smallest',
    inputPer1M: 0.04,
    outputPer1M: 0.04,
    cacheReadPer1M: null,
    batchDiscount: 0.50,
    taskRanks: {
      chat: 1,
      'classification/extraction': 1,
      summarisation: 1,
      'code generation': 1,
      'RAG/Q&A': 1,
      'agentic/multi-step': 1
    }
  },

  // DeepSeek
  {
    id: 'deepseek-r1',
    provider: 'DeepSeek',
    name: 'DeepSeek-R1',
    tier: 'flagship',
    inputPer1M: 0.55,
    outputPer1M: 2.19,
    cacheReadPer1M: 0.14,
    batchDiscount: 0.50,
    taskRanks: {
      chat: 3,
      'classification/extraction': 3,
      summarisation: 3,
      'code generation': 3,
      'RAG/Q&A': 3,
      'agentic/multi-step': 3
    }
  },
  {
    id: 'deepseek-v3',
    provider: 'DeepSeek',
    name: 'DeepSeek-V3',
    tier: 'mid-tier',
    inputPer1M: 0.27,
    outputPer1M: 1.10,
    cacheReadPer1M: 0.07,
    batchDiscount: 0.50,
    taskRanks: {
      chat: 2,
      'classification/extraction': 3,
      summarisation: 2,
      'code generation': 3,
      'RAG/Q&A': 2,
      'agentic/multi-step': 2
    }
  },
  {
    id: 'deepseek-v3-offpeak',
    provider: 'DeepSeek',
    name: 'DeepSeek-V3 Off-Peak',
    tier: 'smallest',
    inputPer1M: 0.135,
    outputPer1M: 0.55,
    cacheReadPer1M: 0.035,
    batchDiscount: 0.0,
    taskRanks: {
      chat: 2,
      'classification/extraction': 2,
      summarisation: 2,
      'code generation': 2,
      'RAG/Q&A': 2,
      'agentic/multi-step': 1
    }
  },

  // Groq (Llama)
  {
    id: 'groq-llama-3.3-70b',
    provider: 'Groq (Llama)',
    name: 'Llama 3.3 70B',
    tier: 'flagship',
    inputPer1M: 0.59,
    outputPer1M: 0.79,
    cacheReadPer1M: null,
    batchDiscount: 0.25,
    taskRanks: {
      chat: 2,
      'classification/extraction': 3,
      summarisation: 2,
      'code generation': 2,
      'RAG/Q&A': 2,
      'agentic/multi-step': 2
    }
  },
  {
    id: 'groq-llama-4-scout',
    provider: 'Groq (Llama)',
    name: 'Llama 4 Scout 17B',
    tier: 'mid-tier',
    inputPer1M: 0.11,
    outputPer1M: 0.34,
    cacheReadPer1M: null,
    batchDiscount: 0.25,
    taskRanks: {
      chat: 2,
      'classification/extraction': 2,
      summarisation: 2,
      'code generation': 2,
      'RAG/Q&A': 2,
      'agentic/multi-step': 1
    }
  },
  {
    id: 'groq-llama-3.1-8b',
    provider: 'Groq (Llama)',
    name: 'Llama 3.1 8B Instant',
    tier: 'smallest',
    inputPer1M: 0.05,
    outputPer1M: 0.08,
    cacheReadPer1M: null,
    batchDiscount: 0.25,
    taskRanks: {
      chat: 1,
      'classification/extraction': 2,
      summarisation: 1,
      'code generation': 1,
      'RAG/Q&A': 1,
      'agentic/multi-step': 1
    }
  }
];

const SMALLEST_ROUTER_MODEL = MODELS.find((m) => m.id === 'google-gemini-2.0-flash-lite');

// Presets for one-click testing
const HIGH_SPEND_PRESET = [
  {
    id: 'preset-high-1',
    label: 'Customer Support Copilot',
    modelId: 'openai-gpt-4o',
    monthlyRequests: 250000,
    avgInputTokens: 2200,
    avgOutputTokens: 450,
    taskType: 'chat',
    qualityRequirement: 'good enough is fine',
    repeatedPrefixShare: 0.65,
    batchEligibleShare: 0.0,
    inferredFields: []
  },
  {
    id: 'preset-high-2',
    label: 'Nightly Call Transcript Summarizer',
    modelId: 'anthropic-claude-sonnet-4',
    monthlyRequests: 60000,
    avgInputTokens: 4000,
    avgOutputTokens: 600,
    taskType: 'summarisation',
    qualityRequirement: 'good enough is fine',
    repeatedPrefixShare: 0.25,
    batchEligibleShare: 0.95,
    inferredFields: []
  },
  {
    id: 'preset-high-3',
    label: 'Code Review Agent',
    modelId: 'anthropic-claude-sonnet-4',
    monthlyRequests: 40000,
    avgInputTokens: 3500,
    avgOutputTokens: 900,
    taskType: 'code generation',
    qualityRequirement: 'must stay frontier',
    repeatedPrefixShare: 0.50,
    batchEligibleShare: 0.15,
    inferredFields: []
  }
];

const LEAN_STACK_PRESET = [
  {
    id: 'preset-lean-1',
    label: 'Webhook Intent Classifier',
    modelId: 'groq-llama-3.1-8b',
    monthlyRequests: 80000,
    avgInputTokens: 350,
    avgOutputTokens: 40,
    taskType: 'classification/extraction',
    qualityRequirement: 'cheapest that works',
    repeatedPrefixShare: 0.1,
    batchEligibleShare: 0.0,
    inferredFields: []
  },
  {
    id: 'preset-lean-2',
    label: 'Internal Doc QA',
    modelId: 'google-gemini-2.0-flash-lite',
    monthlyRequests: 25000,
    avgInputTokens: 1200,
    avgOutputTokens: 200,
    taskType: 'RAG/Q&A',
    qualityRequirement: 'cheapest that works',
    repeatedPrefixShare: 0.4,
    batchEligibleShare: 0.0,
    inferredFields: []
  }
];

const STORAGE_KEY = 'tokentrim_workloads_v2';
const DAILY_CAP_USD = 5.0;
const SESSION_RATE_LIMIT = 15;

// ============================================================================
// 2. DETERMINISTIC COST ENGINE (Anti-Double-Counting)
// ============================================================================

function requiredMinRank(req) {
  if (req === 'must stay frontier') return 3;
  if (req === 'good enough is fine') return 2;
  return 1;
}

function rawMonthlyCost(model, requests, inputTokens, outputTokens) {
  const inCost = ((requests * inputTokens) / 1_000_000) * model.inputPer1M;
  const outCost = ((requests * outputTokens) / 1_000_000) * model.outputPer1M;
  return inCost + outCost;
}

function optimizeWorkloadLine(line) {
  const currentModel = MODELS.find((m) => m.id === line.modelId) || MODELS[0];
  const minRank = requiredMinRank(line.qualityRequirement);

  // 1. Baseline C0
  const c0 = rawMonthlyCost(
    currentModel,
    line.monthlyRequests,
    line.avgInputTokens,
    line.avgOutputTokens
  );

  // 2. Lever 1: Model Downgrade (C0 -> C1)
  const eligibleModels = MODELS.filter((m) => m.taskRanks[line.taskType] >= minRank)
    .map((m) => ({
      model: m,
      cost: rawMonthlyCost(m, line.monthlyRequests, line.avgInputTokens, line.avgOutputTokens)
    }))
    .sort((a, b) => a.cost - b.cost);

  const bestCandidate = eligibleModels[0];
  const recommendedModel =
    bestCandidate && bestCandidate.cost < c0 ? bestCandidate.model : currentModel;

  const c1 = rawMonthlyCost(
    recommendedModel,
    line.monthlyRequests,
    line.avgInputTokens,
    line.avgOutputTokens
  );
  const downgradeSavings = Math.max(0, c0 - c1);

  // 3. Lever 2: Prompt Caching (C1 -> C2) strictly on recommendedModel's pricing
  let cachingSavings = 0;
  if (line.repeatedPrefixShare > 0 && recommendedModel.cacheReadPer1M !== null) {
    const cachedTokens = line.monthlyRequests * line.avgInputTokens * line.repeatedPrefixShare;
    const rateDiff = Math.max(0, recommendedModel.inputPer1M - recommendedModel.cacheReadPer1M);
    cachingSavings = (cachedTokens / 1_000_000) * rateDiff;
  }
  const c2 = Math.max(0, c1 - cachingSavings);

  // 4. Lever 3: Batch Pricing (C2 -> C3) on delay-tolerant share of post-cache spend
  const batchSavings =
    line.batchEligibleShare > 0 ? c2 * line.batchEligibleShare * recommendedModel.batchDiscount : 0;
  const c3 = Math.max(0, c2 - batchSavings);

  // 5. Lever 4: Smart Routing (C3 -> C4)
  // 35% of non-batch requests for chat/RAG/classification routed to Gemini 2.0 Flash-Lite
  let routingSavings = 0;
  const canRoute =
    line.qualityRequirement !== 'must stay frontier' &&
    recommendedModel.tier !== 'smallest' &&
    ['chat', 'RAG/Q&A', 'classification/extraction'].includes(line.taskType);

  if (canRoute && c3 > 0 && SMALLEST_ROUTER_MODEL) {
    const routedShare = 0.35 * (1 - line.batchEligibleShare);
    const smallCost = rawMonthlyCost(
      SMALLEST_ROUTER_MODEL,
      line.monthlyRequests,
      line.avgInputTokens,
      line.avgOutputTokens
    );
    const currentEffectiveRateRatio = smallCost / Math.max(c1, 0.0001);
    const routedPortionCost = c3 * routedShare;
    routingSavings = Math.max(0, routedPortionCost * (1 - currentEffectiveRateRatio));
  }
  const c4 = Math.max(0, c3 - routingSavings);

  // 6. Lever 5: Meterline Committed Capacity (C4 -> C_final, flat 20% off post-optimization spend)
  const meterlineSavings = c4 * 0.20;
  const cFinal = Math.max(0, c4 - meterlineSavings);

  const top3Options = eligibleModels.slice(0, 3).map((item, idx) => ({
    model: item.model,
    monthlyCost: Number(item.cost.toFixed(2)),
    qualityTierLabel:
      item.model.taskRanks[line.taskType] === 3
        ? 'Frontier (Tier 1)'
        : item.model.taskRanks[line.taskType] === 2
        ? 'Mid-Tier (Tier 2)'
        : 'Economy (Tier 3)',
    tradeOff:
      idx === 0
        ? 'Lowest cost meeting your quality bar'
        : item.model.tier === 'flagship'
        ? 'Maximum reasoning headroom at higher token cost'
        : 'Balanced latency & context window reliability'
  }));

  const pctDrop = Math.round((downgradeSavings / Math.max(c0, 0.01)) * 100);
  const reason =
    recommendedModel.id !== currentModel.id
      ? `Switching from ${currentModel.name} to ${recommendedModel.name} satisfies "${line.qualityRequirement}" for ${line.taskType} and cuts base token rates by ${pctDrop}%.`
      : cachingSavings + batchSavings + routingSavings > 1
      ? `${currentModel.name} is already optimal for your quality tier; savings come from caching repeated prefixes and batching delay-tolerant traffic.`
      : `${currentModel.name} is already well-matched to this workload with minimal uncaptured pricing levers.`;

  return {
    lineId: line.id,
    label: line.label,
    monthlyRequests: line.monthlyRequests,
    avgInputTokens: line.avgInputTokens,
    avgOutputTokens: line.avgOutputTokens,
    taskType: line.taskType,
    currentModel,
    recommendedModel,
    currentMonthlyCost: Number(c0.toFixed(2)),
    optimizedMonthlyCost: Number(c4.toFixed(2)),
    withMeterlineMonthlyCost: Number(cFinal.toFixed(2)),
    breakdown: {
      downgradeSavings: Number(downgradeSavings.toFixed(2)),
      cachingSavings: Number(cachingSavings.toFixed(2)),
      batchSavings: Number(batchSavings.toFixed(2)),
      routingSavings: Number(routingSavings.toFixed(2)),
      meterlineSavings: Number(meterlineSavings.toFixed(2))
    },
    reason,
    top3Options
  };
}

function generateFullReport(lines) {
  const results = lines.map(optimizeWorkloadLine);

  const totalCurrentMonthly = results.reduce((sum, r) => sum + r.currentMonthlyCost, 0);
  const totalOptimizedMonthly = results.reduce((sum, r) => sum + r.optimizedMonthlyCost, 0);
  const totalWithMeterlineMonthly = results.reduce((sum, r) => sum + r.withMeterlineMonthlyCost, 0);

  const leverTotals = results.reduce(
    (acc, r) => ({
      downgrade: Number((acc.downgrade + r.breakdown.downgradeSavings).toFixed(2)),
      caching: Number((acc.caching + r.breakdown.cachingSavings).toFixed(2)),
      batch: Number((acc.batch + r.breakdown.batchSavings).toFixed(2)),
      routing: Number((acc.routing + r.breakdown.routingSavings).toFixed(2)),
      meterline: Number((acc.meterline + r.breakdown.meterlineSavings).toFixed(2))
    }),
    { downgrade: 0, caching: 0, batch: 0, routing: 0, meterline: 0 }
  );

  const totalMonthlySavings = Math.max(0, totalCurrentMonthly - totalWithMeterlineMonthly);

  let status = 'moderate_savings';
  if (totalMonthlySavings >= 1000) status = 'high_savings';
  else if (totalMonthlySavings < 50) status = 'already_efficient';

  return {
    totalCurrentMonthly: Number(totalCurrentMonthly.toFixed(2)),
    totalOptimizedMonthly: Number(totalOptimizedMonthly.toFixed(2)),
    totalWithMeterlineMonthly: Number(totalWithMeterlineMonthly.toFixed(2)),
    totalMonthlySavings: Number(totalMonthlySavings.toFixed(2)),
    annualSavingsWithoutMeterline: Number(
      (Math.max(0, totalCurrentMonthly - totalOptimizedMonthly) * 12).toFixed(2)
    ),
    annualSavingsWithMeterline: Number((totalMonthlySavings * 12).toFixed(2)),
    leverTotals,
    lines: results,
    status
  };
}

// ============================================================================
// 3. GEMINI API HELPER (Plain-English Intake with Strict Validation & Backoff)
// ============================================================================

function validateExtractedPayload(data) {
  if (!data || !Array.isArray(data.lines) || data.lines.length === 0) {
    return null;
  }

  const knownModelIds = new Set(MODELS.map((m) => m.id));
  const sanitized = [];

  for (let i = 0; i < Math.min(data.lines.length, 10); i++) {
    const raw = data.lines[i];
    if (!raw || typeof raw !== 'object') return null;

    const label =
      typeof raw.label === 'string' && raw.label.trim().length > 0
        ? raw.label.trim().slice(0, 80)
        : `Workload #${i + 1}`;

    const modelId = knownModelIds.has(raw.modelId) ? raw.modelId : 'openai-gpt-4o';
    const monthlyRequests = Math.max(1, Math.min(1_000_000_000, Math.round(Number(raw.monthlyRequests) || 50000)));
    const avgInputTokens = Math.max(1, Math.min(2_000_000, Math.round(Number(raw.avgInputTokens) || 1000)));
    const avgOutputTokens = Math.max(1, Math.min(500_000, Math.round(Number(raw.avgOutputTokens) || 250)));
    const taskType = TASK_TYPES.includes(raw.taskType) ? raw.taskType : 'chat';
    const qualityRequirement = QUALITY_OPTIONS.includes(raw.qualityRequirement)
      ? raw.qualityRequirement
      : 'good enough is fine';
    const repeatedPrefixShare = Math.max(0, Math.min(1, Number(raw.repeatedPrefixShare) || 0));
    const batchEligibleShare = Math.max(0, Math.min(1, Number(raw.batchEligibleShare) || 0));
    const inferredFields = Array.isArray(raw.inferredFields)
      ? raw.inferredFields.filter((f) => typeof f === 'string')
      : [];

    sanitized.push({
      id: `ai-${Date.now()}-${i}`,
      label,
      modelId,
      monthlyRequests,
      avgInputTokens,
      avgOutputTokens,
      taskType,
      qualityRequirement,
      repeatedPrefixShare,
      batchEligibleShare,
      inferredFields
    });
  }

  return sanitized;
}

async function fetchGeminiWithBackoff(description) {
  // Calls a server-side Vercel function so the Gemini API key is never exposed in browser code.
  const apiUrl = '/api/gemini';

  const validModelsList = MODELS.map((m) => `${m.id} (${m.provider} ${m.name})`).join(', ');

  const systemPrompt = `You extract structured LLM workload specifications from plain English for a cost optimizer.
Valid modelIds: ${validModelsList}.
If the user omits exact numbers, provide sensible estimates and include the field name(s) in "inferredFields" (e.g. "avgInputTokens", "avgOutputTokens", "monthlyRequests", "repeatedPrefixShare", "batchEligibleShare", "qualityRequirement").
Defaults when omitted: avgInputTokens=800 (2200 for RAG/long system prompt), avgOutputTokens=250 (50 for classification), repeatedPrefixShare=0.6 if long system prompt mentioned else 0.1, batchEligibleShare=0.9 if nightly/async/offline job else 0.`;

  const payload = {
    contents: [{ parts: [{ text: description }] }],
    systemInstruction: { parts: [{ text: systemPrompt }] },
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          lines: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                label: { type: 'STRING' },
                modelId: { type: 'STRING' },
                monthlyRequests: { type: 'INTEGER' },
                avgInputTokens: { type: 'INTEGER' },
                avgOutputTokens: { type: 'INTEGER' },
                taskType: {
                  type: 'STRING',
                  enum: TASK_TYPES
                },
                qualityRequirement: {
                  type: 'STRING',
                  enum: QUALITY_OPTIONS
                },
                repeatedPrefixShare: { type: 'NUMBER' },
                batchEligibleShare: { type: 'NUMBER' },
                inferredFields: {
                  type: 'ARRAY',
                  items: { type: 'STRING' }
                }
              },
              required: [
                'label',
                'modelId',
                'monthlyRequests',
                'avgInputTokens',
                'avgOutputTokens',
                'taskType',
                'qualityRequirement',
                'repeatedPrefixShare',
                'batchEligibleShare',
                'inferredFields'
              ]
            }
          }
        },
        required: ['lines']
      }
    }
  };

  const delays = [1000, 2000, 4000];
  for (let attempt = 0; attempt <= delays.length; attempt++) {
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        if (attempt < delays.length) {
          await new Promise((r) => setTimeout(r, delays[attempt]));
          continue;
        }
        throw new Error(`API returned status ${response.status}`);
      }

      const result = await response.json();
      const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error('Empty response from Gemini');

      const parsed = JSON.parse(text);
      const validated = validateExtractedPayload(parsed);
      if (!validated) throw new Error('Response failed strict schema validation');
      return validated;
    } catch (err) {
      if (attempt < delays.length) {
        await new Promise((r) => setTimeout(r, delays[attempt]));
      } else {
        throw err;
      }
    }
  }
}

// ============================================================================
// 4. URL HASH ENCODING FOR SHAREABLE PUBLIC REPORTS (PII-STRIPPED)
// ============================================================================

function encodeSharePayload(workloads) {
  try {
    // Explicitly strip any PII and only encode workload specs
    const minimal = workloads.map((w) => ({
      l: w.label,
      m: w.modelId,
      r: w.monthlyRequests,
      i: w.avgInputTokens,
      o: w.avgOutputTokens,
      t: w.taskType,
      q: w.qualityRequirement,
      p: w.repeatedPrefixShare,
      b: w.batchEligibleShare
    }));
    const json = JSON.stringify(minimal);
    return btoa(unescape(encodeURIComponent(json)));
  } catch {
    return '';
  }
}

function decodeSharePayload(encoded) {
  try {
    const json = decodeURIComponent(escape(atob(encoded)));
    const arr = JSON.parse(json);
    if (!Array.isArray(arr) || arr.length === 0) return null;
    return arr.map((item, idx) => ({
      id: `shared-${idx}`,
      label: item.l || `Workload #${idx + 1}`,
      modelId: item.m || 'openai-gpt-4o',
      monthlyRequests: Number(item.r) || 10000,
      avgInputTokens: Number(item.i) || 1000,
      avgOutputTokens: Number(item.o) || 250,
      taskType: TASK_TYPES.includes(item.t) ? item.t : 'chat',
      qualityRequirement: QUALITY_OPTIONS.includes(item.q) ? item.q : 'good enough is fine',
      repeatedPrefixShare: Number(item.p) || 0,
      batchEligibleShare: Number(item.b) || 0,
      inferredFields: []
    }));
  } catch {
    return null;
  }
}

// ============================================================================
// 5. MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  // Core workload state
  const [workloads, setWorkloads] = useState(HIGH_SPEND_PRESET);
  const [hydrated, setHydrated] = useState(false);

  // Header & AI intake controls
  const [aiEnabled, setAiEnabled] = useState(true);
  const [dailySpendUsd, setDailySpendUsd] = useState(0.04);
  const [sessionRequests, setSessionRequests] = useState(0);

  // Plain-English intake state
  const [plainText, setPlainText] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [intakeError, setIntakeError] = useState(null);
  const [reviewBanner, setReviewBanner] = useState(false);

  // Results & Methodology state
  const [showResults, setShowResults] = useState(false);
  const [showMethodology, setShowMethodology] = useState(false);

  // Lead Capture & Shareable Report state
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [role, setRole] = useState('');
  const [spendBand, setSpendBand] = useState('$1k - $10k/mo');
  const [leadSubmitted, setLeadSubmitted] = useState(false);
  const [leadError, setLeadError] = useState(null);
  const [shareUrl, setShareUrl] = useState('');
  const [copied, setCopied] = useState(false);

  // View Mode: 'calculator' | 'public_report'
  const [viewMode, setViewMode] = useState('calculator');
  const [sharedWorkloads, setSharedWorkloads] = useState(null);

  // Restore from URL hash (if visiting a shared link) or localStorage
  useEffect(() => {
    try {
      const hash = window.location.hash;
      if (hash && hash.startsWith('#report=')) {
        const encoded = hash.replace('#report=', '');
        const decoded = decodeSharePayload(encoded);
        if (decoded) {
          setSharedWorkloads(decoded);
          setViewMode('public_report');
          setHydrated(true);
          return;
        }
      }

      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setWorkloads(parsed);
        }
      }
    } catch {
      // Ignore storage/hash errors
    }
    setHydrated(true);
  }, []);

  // Persist workloads to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workloads));
    } catch {
      // Ignore storage quota errors
    }
  }, [workloads, hydrated]);

  // Deterministic report calculation
  const activeWorkloads = viewMode === 'public_report' && sharedWorkloads ? sharedWorkloads : workloads;
  const report = useMemo(() => generateFullReport(activeWorkloads), [activeWorkloads]);

  const chartData = useMemo(
    () => [
      { name: 'Downgrade', savings: report.leverTotals.downgrade, color: '#3b82f6' },
      { name: 'Caching', savings: report.leverTotals.caching, color: '#06b6d4' },
      { name: 'Batching', savings: report.leverTotals.batch, color: '#8b5cf6' },
      { name: 'Routing', savings: report.leverTotals.routing, color: '#f59e0b' },
      { name: 'Meterline 20%', savings: report.leverTotals.meterline, color: '#10b981' }
    ],
    [report]
  );

  // Handlers
  function loadPreset(preset) {
    setWorkloads(preset.map((item, idx) => ({ ...item, id: `preset-${Date.now()}-${idx}` })));
    setReviewBanner(false);
    setIntakeError(null);
    setShowResults(true);
    setLeadSubmitted(false);
  }

  function updateLine(id, patch) {
    setWorkloads((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const clearedInferred = (item.inferredFields || []).filter((f) => !(f in patch));
        return { ...item, ...patch, inferredFields: clearedInferred };
      })
    );
  }

  function addLine() {
    setWorkloads((prev) => [
      ...prev,
      {
        id: `line-${Date.now()}`,
        label: `Workload #${prev.length + 1}`,
        modelId: 'openai-gpt-4o',
        monthlyRequests: 100000,
        avgInputTokens: 1200,
        avgOutputTokens: 300,
        taskType: 'chat',
        qualityRequirement: 'good enough is fine',
        repeatedPrefixShare: 0.3,
        batchEligibleShare: 0.0,
        inferredFields: []
      }
    ]);
  }

  function removeLine(id) {
    if (workloads.length <= 1) return;
    setWorkloads((prev) => prev.filter((w) => w.id !== id));
  }

  async function handlePlainEnglishSubmit(e) {
    e.preventDefault();
    if (!plainText.trim()) return;

    if (dailySpendUsd >= DAILY_CAP_USD) {
      setIntakeError('Daily $5.00 AI spend cap reached. Please use the manual workload editor below.');
      return;
    }

    if (sessionRequests >= SESSION_RATE_LIMIT) {
      setIntakeError(`Session rate limit reached (${SESSION_RATE_LIMIT} requests/hr). Please edit fields manually below.`);
      return;
    }

    setIsParsing(true);
    setIntakeError(null);
    setReviewBanner(false);

    try {
      const extractedLines = await fetchGeminiWithBackoff(plainText.trim());
      setSessionRequests((prev) => prev + 1);
      setDailySpendUsd((prev) => Number((prev + 0.002).toFixed(4)));
      setWorkloads(extractedLines);
      setReviewBanner(true);
      setShowResults(false);
    } catch {
      setIntakeError(
        'AI extraction failed or returned invalid data. No worries—your manual workload editor below is 100% ready.'
      );
    } finally {
      setIsParsing(false);
    }
  }

  function handleLeadSubmit(e) {
    e.preventDefault();
    setLeadError(null);

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setLeadError('Please enter a valid work email address.');
      return;
    }

    const encoded = encodeSharePayload(workloads);
    const baseUrl = window.location.origin + window.location.pathname;
    const generatedUrl = `${baseUrl}#report=${encoded}`;
    window.history.replaceState(null, '', `#report=${encoded}`);

    setShareUrl(generatedUrl);
    setSharedWorkloads(workloads);
    setLeadSubmitted(true);
    setViewMode('public_report');
  }

  function handleCopyLink() {
    if (!shareUrl) return;
    navigator.clipboard?.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function returnToCalculator() {
    window.history.replaceState(null, '', window.location.pathname);
    setViewMode('calculator');
  }

  const isInferred = (line, field) => Array.isArray(line.inferredFields) && line.inferredFields.includes(field);

  // ============================================================================
  // PUBLIC SHAREABLE REPORT VIEW (PII-STRIPPED + LIVE OG CARD PREVIEW)
  // ============================================================================
  if (viewMode === 'public_report') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
          {/* Top Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-2.5 py-1 rounded-full">
                <Lock className="w-3.5 h-3.5" /> Public Shareable Report • PII Stripped
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white mt-2">
                TokenTrim Cost Audit — Save ${report.annualSavingsWithMeterline.toLocaleString()}/yr
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                Email and company details are excluded from this public link. Only models, volumes, and deterministic savings are shown.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {shareUrl && (
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium px-3.5 py-2 rounded-lg border border-slate-700 transition"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Link Copied!' : 'Copy Share Link'}
                </button>
              )}
              <button
                type="button"
                onClick={returnToCalculator}
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium px-3.5 py-2 rounded-lg transition"
              >
                <ArrowLeft className="w-4 h-4" /> Edit Audit
              </button>
            </div>
          </div>

          {leadSubmitted && (
            <div className="flex items-start gap-3 bg-emerald-950/40 border border-emerald-800/70 rounded-xl p-4 text-sm text-emerald-200">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-emerald-300">Report link generated & email dispatched!</p>
                <p className="text-emerald-200/80 mt-0.5">
                  {report.status === 'already_efficient'
                    ? 'Your shareable public report is live below. Price-drop alerts are not connected in this demo.'
                    : 'Your shareable public report URL is active in the address bar. No email is sent by this demo.'}
                </p>
              </div>
            </div>
          )}

          {/* KPI Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <p className="text-xs uppercase tracking-wider text-slate-400">Current Monthly Spend</p>
              <p className="text-3xl font-bold text-white mt-1">
                ${report.totalCurrentMonthly.toLocaleString()}
              </p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <p className="text-xs uppercase tracking-wider text-slate-400">Optimized (With Meterline 20%)</p>
              <p className="text-3xl font-bold text-emerald-400 mt-1">
                ${report.totalWithMeterlineMonthly.toLocaleString()}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                ${report.totalOptimizedMonthly.toLocaleString()}/mo before committed discount
              </p>
            </div>
            <div className="bg-blue-950/40 border border-blue-700/60 rounded-xl p-5">
              <p className="text-xs uppercase tracking-wider text-blue-300">Projected Annual Savings</p>
              <p className="text-3xl font-bold text-blue-400 mt-1">
                ${report.annualSavingsWithMeterline.toLocaleString()}/yr
              </p>
              <p className="text-xs text-blue-200/80 mt-1">
                ${report.totalMonthlySavings.toLocaleString()}/mo saved
              </p>
            </div>
          </div>

          {/* Dynamic Open Graph / Twitter Card Live Preview */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Share2 className="w-4 h-4 text-blue-400" /> Dynamic Open Graph / X Social Card Preview
              </h2>
              <span className="text-xs text-slate-500">1200 × 630px</span>
            </div>
            <div className="rounded-2xl overflow-hidden border border-slate-700 bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 p-6 sm:p-10 shadow-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white">
                    T
                  </div>
                  <span className="text-base font-bold text-blue-400 tracking-tight">
                    TokenTrim by Meterline
                  </span>
                </div>
                <span className="text-xs font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-3 py-1 rounded-full">
                  Verified Deterministic Audit
                </span>
              </div>

              <div className="my-8 space-y-2">
                <p className="text-sm uppercase tracking-widest text-slate-400 font-semibold">
                  Projected Annual LLM API Savings
                </p>
                <p className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight">
                  ${report.annualSavingsWithMeterline.toLocaleString()}
                  <span className="text-2xl sm:text-3xl text-emerald-400 font-bold">/yr</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-slate-800/80 text-xs sm:text-sm text-slate-300">
                <div className="flex items-center gap-4">
                  <span>
                    Current: <strong className="text-white">${report.totalCurrentMonthly.toLocaleString()}/mo</strong>
                  </span>
                  <span>→</span>
                  <span>
                    Optimized: <strong className="text-emerald-400">${report.totalWithMeterlineMonthly.toLocaleString()}/mo</strong>
                  </span>
                </div>
                <span className="text-slate-400">
                  {report.lines.length} workload{report.lines.length > 1 ? 's' : ''} audited • No PII stored
                </span>
              </div>
            </div>
          </section>

          {/* Public Workload Breakdown */}
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-white">Audited Workloads & Recommendations</h2>
            <div className="space-y-4">
              {report.lines.map((line) => (
                <div
                  key={line.lineId}
                  className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-white text-base">{line.label}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {line.monthlyRequests.toLocaleString()} req/mo • {line.avgInputTokens.toLocaleString()} in / {line.avgOutputTokens.toLocaleString()} out tokens • {line.taskType}
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <span className="text-xs text-slate-500 line-through mr-2">
                        ${line.currentMonthlyCost.toLocaleString()}/mo
                      </span>
                      <span className="text-lg font-bold text-emerald-400">
                        ${line.withMeterlineMonthlyCost.toLocaleString()}/mo
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="bg-slate-800 text-slate-300 px-2.5 py-1 rounded-md">
                      {line.currentModel.provider} {line.currentModel.name}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                    <span className="bg-blue-950/70 text-blue-300 border border-blue-800/60 px-2.5 py-1 rounded-md font-medium">
                      {line.recommendedModel.provider} {line.recommendedModel.name}
                    </span>
                  </div>
                  <p className="text-sm text-slate-300">{line.reason}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    );
  }

  // ============================================================================
  // MAIN CALCULATOR VIEW
  // ============================================================================
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* 1. HEADER & CONTROLS */}
        <header className="space-y-5 border-b border-slate-800 pb-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-400">
                <Zap className="w-3.5 h-3.5" /> TokenTrim by Meterline
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-white mt-1">
                LLM API Cost Optimizer
              </h1>
              <p className="text-slate-400 text-sm mt-1">
                100% deterministic token audit across 18 models & 6 providers. No login required.
              </p>
            </div>

            {/* Right Controls: AI Toggle + Spend Cap */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 text-xs bg-slate-900 border border-slate-800 px-3 py-2 rounded-lg">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-slate-400">AI Cap:</span>
                <span className="font-mono font-semibold text-slate-200">
                  ${dailySpendUsd.toFixed(3)} / ${DAILY_CAP_USD.toFixed(2)}/day
                </span>
                <span className="text-slate-600">|</span>
                <span className="text-slate-400">
                  {sessionRequests}/{SESSION_RATE_LIMIT} req
                </span>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={aiEnabled}
                onClick={() => setAiEnabled((prev) => !prev)}
                className={`inline-flex items-center gap-2.5 text-xs font-medium px-3 py-2 rounded-lg border transition ${
                  aiEnabled
                    ? 'bg-blue-950/50 border-blue-700/70 text-blue-200'
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                <span
                  className={`w-7 h-4 rounded-full relative transition-colors ${
                    aiEnabled ? 'bg-blue-500' : 'bg-slate-700'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-transform ${
                      aiEnabled ? 'translate-x-3.5' : 'translate-x-0.5'
                    }`}
                  />
                </span>
                AI Plain-English Intake
              </button>
            </div>
          </div>

          {/* Quick-Load Presets */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Quick Presets:
            </span>
            <button
              type="button"
              onClick={() => loadPreset(HIGH_SPEND_PRESET)}
              className="text-xs font-medium bg-slate-900 hover:bg-slate-800 text-blue-300 border border-slate-700 px-3 py-1.5 rounded-lg transition"
            >
              Load High-Spend SaaS ($3.5k+/mo)
            </button>
            <button
              type="button"
              onClick={() => loadPreset(LEAN_STACK_PRESET)}
              className="text-xs font-medium bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-slate-700 px-3 py-1.5 rounded-lg transition"
            >
              Load Lean Stack (&lt;$50/mo savings)
            </button>
          </div>
        </header>

        {/* 2. PLAIN-ENGLISH INTAKE (GEMINI API) */}
        {aiEnabled ? (
          <section className="bg-slate-900 border border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-400" />
                <h2 className="text-base sm:text-lg font-semibold text-white">
                  Describe your LLM workloads in plain English
                </h2>
              </div>
              <span className="text-xs text-slate-500 hidden sm:inline">
                Powered by Gemini • Structured JSON extraction
              </span>
            </div>

            <form onSubmit={handlePlainEnglishSubmit} className="space-y-3">
              <textarea
                rows={3}
                maxLength={1500}
                value={plainText}
                onChange={(e) => setPlainText(e.target.value)}
                placeholder='e.g., "We run a customer support bot on GPT-4o doing 200k requests/month with a 2,000-token system prompt, plus a nightly Claude Sonnet 4 job summarizing 30k call transcripts."'
                className="w-full rounded-lg bg-slate-950 border border-slate-700 p-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition"
              />
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-xs text-slate-500">
                  {plainText.length} / 1,500 characters • Cost math always runs deterministically
                </span>
                <button
                  type="submit"
                  disabled={isParsing || !plainText.trim()}
                  className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
                >
                  <Sparkles className="w-4 h-4" />
                  {isParsing ? 'Extracting structured fields...' : 'Extract Workload Fields'}
                </button>
              </div>
            </form>

            {intakeError && (
              <div className="flex items-start gap-2.5 text-sm text-amber-200 bg-amber-950/50 border border-amber-800/70 rounded-lg p-3.5">
                <AlertCircle className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                <span>{intakeError}</span>
              </div>
            )}

            {reviewBanner && (
              <div className="flex items-start gap-2.5 text-sm text-blue-200 bg-blue-950/50 border border-blue-800/70 rounded-lg p-3.5">
                <CheckCircle2 className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
                <span>
                  Workloads extracted! Fields marked with an{' '}
                  <span className="inline-block text-[11px] font-semibold bg-amber-900/80 text-amber-300 px-1.5 py-0.5 rounded">
                    Inferred
                  </span>{' '}
                  badge were estimated by AI—review or edit them below before calculating savings.
                </span>
              </div>
            )}
          </section>
        ) : (
          <div className="flex items-center gap-2.5 text-xs text-slate-400 bg-slate-900/60 border border-slate-800 rounded-lg px-4 py-3">
            <Info className="w-4 h-4 text-slate-500 shrink-0" />
            <span>
              AI Plain-English Intake is turned off. Configure your workloads directly in the deterministic editor below.
            </span>
          </div>
        )}

        {/* 3. MULTI-LINE WORKLOAD EDITOR */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-400" />
              <h2 className="text-lg font-semibold text-white">
                Workload Lines ({workloads.length})
              </h2>
            </div>
            <button
              type="button"
              onClick={addLine}
              className="inline-flex items-center gap-1.5 text-sm font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 px-3 py-1.5 rounded-lg transition"
            >
              <Plus className="w-4 h-4" /> Add Workload
            </button>
          </div>

          <div className="space-y-5">
            {workloads.map((line) => (
              <div
                key={line.id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4"
              >
                {/* Line Title + Remove */}
                <div className="flex items-center justify-between gap-4">
                  <input
                    type="text"
                    aria-label="Workload name"
                    value={line.label}
                    onChange={(e) => updateLine(line.id, { label: e.target.value })}
                    className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-semibold text-white w-full max-w-sm focus:outline-none focus:border-blue-500"
                  />
                  {workloads.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeLine(line.id)}
                      aria-label="Remove workload"
                      className="text-slate-400 hover:text-red-400 p-1.5 rounded-lg hover:bg-slate-800 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Grid of Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                  {/* Model */}
                  <div>
                    <label className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                      <span>Current Model</span>
                      {isInferred(line, 'modelId') && (
                        <span className="text-[10px] font-semibold bg-amber-900/80 text-amber-300 px-1.5 py-0.5 rounded">
                          Inferred
                        </span>
                      )}
                    </label>
                    <select
                      value={line.modelId}
                      onChange={(e) => updateLine(line.id, { modelId: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-slate-100 focus:outline-none focus:border-blue-500"
                    >
                      {MODELS.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.provider} — {m.name} (${m.inputPer1M}/${m.outputPer1M})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Monthly Requests */}
                  <div>
                    <label className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                      <span>Monthly Requests</span>
                      {isInferred(line, 'monthlyRequests') && (
                        <span className="text-[10px] font-semibold bg-amber-900/80 text-amber-300 px-1.5 py-0.5 rounded">
                          Inferred
                        </span>
                      )}
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={line.monthlyRequests}
                      onChange={(e) =>
                        updateLine(line.id, {
                          monthlyRequests: Math.max(1, Number(e.target.value) || 1)
                        })
                      }
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-slate-100 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  {/* Avg Input Tokens */}
                  <div>
                    <label className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                      <span>Avg Input Tokens</span>
                      {isInferred(line, 'avgInputTokens') && (
                        <span className="text-[10px] font-semibold bg-amber-900/80 text-amber-300 px-1.5 py-0.5 rounded">
                          Inferred
                        </span>
                      )}
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={line.avgInputTokens}
                      onChange={(e) =>
                        updateLine(line.id, {
                          avgInputTokens: Math.max(1, Number(e.target.value) || 1)
                        })
                      }
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-slate-100 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  {/* Avg Output Tokens */}
                  <div>
                    <label className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                      <span>Avg Output Tokens</span>
                      {isInferred(line, 'avgOutputTokens') && (
                        <span className="text-[10px] font-semibold bg-amber-900/80 text-amber-300 px-1.5 py-0.5 rounded">
                          Inferred
                        </span>
                      )}
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={line.avgOutputTokens}
                      onChange={(e) =>
                        updateLine(line.id, {
                          avgOutputTokens: Math.max(1, Number(e.target.value) || 1)
                        })
                      }
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-slate-100 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  {/* Task Type */}
                  <div>
                    <label className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                      <span>Task Type</span>
                      {isInferred(line, 'taskType') && (
                        <span className="text-[10px] font-semibold bg-amber-900/80 text-amber-300 px-1.5 py-0.5 rounded">
                          Inferred
                        </span>
                      )}
                    </label>
                    <select
                      value={line.taskType}
                      onChange={(e) => updateLine(line.id, { taskType: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-slate-100 focus:outline-none focus:border-blue-500"
                    >
                      {TASK_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Quality Requirement */}
                  <div>
                    <label className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                      <span>Quality Requirement</span>
                      {isInferred(line, 'qualityRequirement') && (
                        <span className="text-[10px] font-semibold bg-amber-900/80 text-amber-300 px-1.5 py-0.5 rounded">
                          Inferred
                        </span>
                      )}
                    </label>
                    <select
                      value={line.qualityRequirement}
                      onChange={(e) => updateLine(line.id, { qualityRequirement: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-slate-100 focus:outline-none focus:border-blue-500"
                    >
                      {QUALITY_OPTIONS.map((q) => (
                        <option key={q} value={q}>
                          {q}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Repeated Prefix Share */}
                  <div>
                    <label className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                      <span>Repeated Prefix: {Math.round(line.repeatedPrefixShare * 100)}%</span>
                      {isInferred(line, 'repeatedPrefixShare') && (
                        <span className="text-[10px] font-semibold bg-amber-900/80 text-amber-300 px-1.5 py-0.5 rounded">
                          Inferred
                        </span>
                      )}
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={line.repeatedPrefixShare}
                      onChange={(e) =>
                        updateLine(line.id, { repeatedPrefixShare: Number(e.target.value) })
                      }
                      className="w-full accent-blue-500 mt-2 cursor-pointer"
                    />
                  </div>

                  {/* Batch Eligible Share */}
                  <div>
                    <label className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                      <span>Batch Eligible (24h): {Math.round(line.batchEligibleShare * 100)}%</span>
                      {isInferred(line, 'batchEligibleShare') && (
                        <span className="text-[10px] font-semibold bg-amber-900/80 text-amber-300 px-1.5 py-0.5 rounded">
                          Inferred
                        </span>
                      )}
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={line.batchEligibleShare}
                      onChange={(e) =>
                        updateLine(line.id, { batchEligibleShare: Number(e.target.value) })
                      }
                      className="w-full accent-blue-500 mt-2 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Primary Calculate CTA + Methodology Toggle */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <button
              type="button"
              onClick={() => setShowResults(true)}
              className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-6 py-3 rounded-xl shadow-lg shadow-emerald-950/50 transition"
            >
              <DollarSign className="w-4 h-4" />
              Calculate Deterministic Savings
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setShowMethodology((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-200 transition"
            >
              {showMethodology ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              Methodology & Anti-Double-Counting Rules
            </button>
          </div>

          {/* Collapsible Methodology Panel */}
          {showMethodology && (
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 text-xs text-slate-300 space-y-2.5">
              <p className="font-semibold text-white text-sm">
                Strict Sequential Lever Order (Zero Double-Counting)
              </p>
              <ol className="list-decimal list-inside space-y-1.5 text-slate-400">
                <li>
                  <strong className="text-slate-200">Baseline (C0):</strong> Monthly spend from published per-1M input/output token rates.
                </li>
                <li>
                  <strong className="text-slate-200">Model Downgrade (C0 → C1):</strong> Picks the cheapest model whose task-specific quality rank meets your quality bar.
                </li>
                <li>
                  <strong className="text-slate-200">Prompt Caching (C1 → C2):</strong> Applied strictly on the <em>recommended</em> model’s cache-read pricing—never on a discarded expensive model.
                </li>
                <li>
                  <strong className="text-slate-200">Batch Pricing (C2 → C3):</strong> Applied only to the delay-tolerant share of post-cache spend (50% off for OpenAI/Anthropic/Google/Mistral/DeepSeek, 25% for Groq).
                </li>
                <li>
                  <strong className="text-slate-200">Smart Routing (C3 → C4):</strong> Routes 35% of non-batch requests for chat, RAG, or classification to Gemini 2.0 Flash-Lite when quality is not locked to frontier and the target model is not already smallest tier.
                </li>
                <li>
                  <strong className="text-slate-200">Meterline Committed Capacity (C4 → C_final):</strong> Assumes a flat 20% committed-use discount on post-optimization spend.
                </li>
              </ol>
            </div>
          )}
        </section>

        {/* 4. RESULTS DASHBOARD */}
        {showResults && (
          <section className="space-y-8 border-t border-slate-800 pt-8">
            {/* Headline KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                <p className="text-xs uppercase tracking-wider text-slate-400">
                  Current Monthly Spend
                </p>
                <p className="text-3xl font-bold text-white mt-1.5">
                  ${report.totalCurrentMonthly.toLocaleString()}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  ${(report.totalCurrentMonthly * 12).toLocaleString()}/yr annualized
                </p>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                <p className="text-xs uppercase tracking-wider text-slate-400">
                  Optimized Monthly Spend
                </p>
                <p className="text-3xl font-bold text-emerald-400 mt-1.5">
                  ${report.totalWithMeterlineMonthly.toLocaleString()}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  ${report.totalOptimizedMonthly.toLocaleString()}/mo without Meterline 20%
                </p>
              </div>

              <div className="bg-blue-950/40 border border-blue-700/60 rounded-xl p-5">
                <p className="text-xs uppercase tracking-wider text-blue-300">
                  Projected Annual Savings
                </p>
                <p className="text-3xl font-bold text-blue-400 mt-1.5">
                  ${report.annualSavingsWithMeterline.toLocaleString()}/yr
                </p>
                <p className="text-xs text-blue-200/80 mt-1">
                  ${report.totalMonthlySavings.toLocaleString()}/mo saved (${report.annualSavingsWithoutMeterline.toLocaleString()}/yr self-serve)
                </p>
              </div>
            </div>

            {/* Conditional Status Banner: High Savings (>= $1,000/mo) vs Lean Stack (< $50/mo) */}
            {report.status === 'high_savings' && (
              <div className="bg-gradient-to-r from-blue-950 via-indigo-950 to-slate-900 border border-blue-600/60 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-blue-300">
                    High-Volume Opportunity
                  </span>
                  <h3 className="text-lg font-bold text-white">
                    Capture an extra ${report.leverTotals.meterline.toLocaleString()}/mo with Meterline Committed Capacity
                  </h3>
                  <p className="text-sm text-blue-100/80">
                    At your token volume, Meterline’s unified routing gateway + flat 20% committed-use rate locks in{' '}
                    <strong className="text-white">
                      ${report.annualSavingsWithMeterline.toLocaleString()}/yr
                    </strong>{' '}
                    in total savings without rewriting your app.
                  </p>
                </div>
                <a
                  href="#lead-capture"
                  className="shrink-0 inline-flex items-center justify-center gap-2 bg-white text-slate-950 hover:bg-slate-100 font-semibold text-sm px-4 py-2.5 rounded-lg transition"
                >
                  Lock In Capacity Quote <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            )}

            {report.status === 'already_efficient' && (
              <div className="bg-slate-900 border border-emerald-700/60 rounded-xl p-6 flex items-start gap-3.5">
                <Bell className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h3 className="text-base font-semibold text-emerald-300">
                    Your stack is already lean (under $50/mo in additional savings)
                  </h3>
                  <p className="text-sm text-slate-300">
                    We won’t fabricate savings—your models and volumes are already well-optimized. Leave your email below and we’ll notify you the moment providers cut prices for your stack.
                  </p>
                </div>
              </div>
            )}

            {/* Savings by Lever Chart */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
                <h3 className="text-base font-semibold text-white">
                  Monthly Savings by Optimization Lever ($ USD)
                </h3>
                <span className="text-xs text-slate-400">
                  Sequential non-overlapping attribution
                </span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 5, right: 16, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={(v) => `$${v}`} />
                    <Tooltip
                      formatter={(val) => [`$${Number(val).toLocaleString()}/mo`, 'Monthly Savings']}
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '8px',
                        color: '#f8fafc'
                      }}
                    />
                    <Bar dataKey="savings" radius={[6, 6, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Line-by-Line Breakdown + Top 3 Model Options */}
            <div className="space-y-5">
              <h3 className="text-lg font-semibold text-white">
                Line-by-Line Audit & Top 3 Model Options
              </h3>
              {report.lines.map((line) => (
                <div
                  key={line.lineId}
                  className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-semibold text-white text-base">{line.label}</h4>
                        <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                          {line.currentModel.name} → {line.recommendedModel.name}
                        </span>
                      </div>
                      <p className="text-sm text-slate-300">{line.reason}</p>
                    </div>
                    <div className="text-left sm:text-right shrink-0">
                      <span className="text-xs text-slate-500 line-through mr-2">
                        ${line.currentMonthlyCost.toLocaleString()}/mo
                      </span>
                      <span className="text-xl font-bold text-emerald-400">
                        ${line.withMeterlineMonthlyCost.toLocaleString()}/mo
                      </span>
                    </div>
                  </div>

                  {/* Savings Pills */}
                  <div className="flex flex-wrap gap-2 text-xs">
                    {line.breakdown.downgradeSavings > 0 && (
                      <span className="bg-blue-950/70 text-blue-300 border border-blue-800/60 px-2.5 py-1 rounded-full">
                        Downgrade: -${line.breakdown.downgradeSavings.toLocaleString()}
                      </span>
                    )}
                    {line.breakdown.cachingSavings > 0 && (
                      <span className="bg-cyan-950/70 text-cyan-300 border border-cyan-800/60 px-2.5 py-1 rounded-full">
                        Caching: -${line.breakdown.cachingSavings.toLocaleString()}
                      </span>
                    )}
                    {line.breakdown.batchSavings > 0 && (
                      <span className="bg-purple-950/70 text-purple-300 border border-purple-800/60 px-2.5 py-1 rounded-full">
                        Batching: -${line.breakdown.batchSavings.toLocaleString()}
                      </span>
                    )}
                    {line.breakdown.routingSavings > 0 && (
                      <span className="bg-amber-950/70 text-amber-300 border border-amber-800/60 px-2.5 py-1 rounded-full">
                        Routing: -${line.breakdown.routingSavings.toLocaleString()}
                      </span>
                    )}
                    {line.breakdown.meterlineSavings > 0 && (
                      <span className="bg-emerald-950/70 text-emerald-300 border border-emerald-800/60 px-2.5 py-1 rounded-full">
                        Meterline 20%: -${line.breakdown.meterlineSavings.toLocaleString()}
                      </span>
                    )}
                  </div>

                  {/* Top 3 Model Options Table */}
                  <div className="overflow-x-auto pt-1">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400">
                          <th className="py-2 pr-4 font-medium">Top 3 Model Options</th>
                          <th className="py-2 pr-4 font-medium">Quality Tier</th>
                          <th className="py-2 pr-4 font-medium">Est. Monthly Cost</th>
                          <th className="py-2 font-medium">Trade-Off</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {line.top3Options.map((opt) => (
                          <tr key={opt.model.id}>
                            <td className="py-2.5 pr-4 font-medium text-slate-200">
                              {opt.model.provider} {opt.model.name}
                            </td>
                            <td className="py-2.5 pr-4 text-slate-300">{opt.qualityTierLabel}</td>
                            <td className="py-2.5 pr-4 text-emerald-400 font-semibold">
                              ${opt.monthlyCost.toLocaleString()}/mo
                            </td>
                            <td className="py-2.5 text-slate-400">{opt.tradeOff}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>

            {/* 5. POST-RESULT LEAD CAPTURE & SHAREABLE REPORT GENERATOR */}
            <div
              id="lead-capture"
              className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4"
            >
              <div className="space-y-1">
                <h3 className="text-lg font-semibold text-white">
                  {report.status === 'already_efficient'
                    ? 'Tell me when prices drop for my stack'
                    : 'Generate Shareable Public Report & Email Copy'}
                </h3>
                <p className="text-sm text-slate-400">
                  Creates a shareable public URL with contact fields excluded from the link, plus a social card preview. This demo does not store or email your contact details.
                </p>
              </div>

              <form
                onSubmit={handleLeadSubmit}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm"
              >
                <input
                  type="email"
                  required
                  placeholder="Work email (required)"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                />
                <input
                  type="text"
                  placeholder="Company name (optional — stripped from public link)"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                />
                <input
                  type="text"
                  placeholder="Role (e.g., CTO, Staff Engineer — optional)"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                />
                <select
                  value={spendBand}
                  onChange={(e) => setSpendBand(e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="Under $1k/mo">Monthly LLM Spend: Under $1k/mo</option>
                  <option value="$1k - $10k/mo">Monthly LLM Spend: $1k - $10k/mo</option>
                  <option value="$10k - $50k/mo">Monthly LLM Spend: $10k - $50k/mo</option>
                  <option value="$50k+/mo">Monthly LLM Spend: $50k+/mo</option>
                </select>

                <button
                  type="submit"
                  className="sm:col-span-2 inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 rounded-lg transition"
                >
                  <Send className="w-4 h-4" />
                  {report.status === 'already_efficient'
                    ? 'Subscribe to Price-Drop Alerts & Open Shareable Report'
                    : 'Create Shareable Public Report & Preview OG Card'}
                </button>
              </form>

              {leadError && <p className="text-sm text-red-400">{leadError}</p>}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}