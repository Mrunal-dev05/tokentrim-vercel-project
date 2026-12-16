/** Pure model catalogue, deterministic cost engine, and intake normalization. */
export const TASK_TYPES = [
  'chat',
  'classification/extraction',
  'summarisation',
  'code generation',
  'RAG/Q&A',
  'agentic/multi-step'
];

export const QUALITY_OPTIONS = [
  'must stay frontier',
  'good enough is fine',
  'cheapest that works'
];

export const MODELS = [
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
export const HIGH_SPEND_PRESET = [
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

export const LEAN_STACK_PRESET = [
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


export function requiredMinRank(req) {
  if (req === 'must stay frontier') return 3;
  if (req === 'good enough is fine') return 2;
  return 1;
}

export function rawMonthlyCost(model, requests, inputTokens, outputTokens) {
  const inCost = ((requests * inputTokens) / 1_000_000) * model.inputPer1M;
  const outCost = ((requests * outputTokens) / 1_000_000) * model.outputPer1M;
  return inCost + outCost;
}

export function optimizeWorkloadLine(line) {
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

export function generateFullReport(lines) {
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


export function validateExtractedPayload(data) {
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

