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
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

// ============================================================================
// 1. MODEL CATALOG & PRICING DATA (18 Models across 6 Providers)
// ============================================================================

import { MODELS, TASK_TYPES, QUALITY_OPTIONS, HIGH_SPEND_PRESET, LEAN_STACK_PRESET, generateFullReport, validateExtractedPayload } from './lib/costEngine.js';

const STORAGE_KEY = 'tokentrim_workloads_v2';
const DAILY_CAP_USD = 5.0;
const SESSION_RATE_LIMIT = 15;

// ============================================================================
// 2. DETERMINISTIC COST ENGINE (Anti-Double-Counting)
// ============================================================================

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
  const [showShareModal, setShowShareModal] = useState(false);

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

  const spendComparisonData = useMemo(
    () => report.lines.map((line) => ({
      name: line.label,
      current: line.currentMonthlyCost,
      optimized: line.withMeterlineMonthlyCost
    })),
    [report]
  );

  const cacheablePrefixShare = useMemo(() => {
    const totalInputTokens = activeWorkloads.reduce(
      (sum, line) => sum + Number(line.monthlyRequests || 0) * Number(line.avgInputTokens || 0),
      0
    );
    const repeatedInputTokens = activeWorkloads.reduce(
      (sum, line) => sum + Number(line.monthlyRequests || 0) *
        Number(line.avgInputTokens || 0) * Number(line.repeatedPrefixShare || 0),
      0
    );
    return totalInputTokens > 0 ? Math.round((repeatedInputTokens / totalInputTokens) * 100) : 0;
  }, [activeWorkloads]);

  const efficiencyGain = report.totalCurrentMonthly > 0
    ? Math.max(0, (1 - report.totalWithMeterlineMonthly / report.totalCurrentMonthly) * 100)
    : 0;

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

  function handleShareReport() {
    const encoded = encodeSharePayload(activeWorkloads);
    if (!encoded) return;
    const baseUrl = window.location.origin + window.location.pathname;
    const generatedUrl = `${baseUrl}#report=${encoded}`;
    window.history.replaceState(null, '', `#report=${encoded}`);
    setShareUrl(generatedUrl);
    setSharedWorkloads(activeWorkloads);
    setCopied(false);
    setShowShareModal(true);
  }

  async function handleCopyLink() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setLeadError('Clipboard access was blocked. Copy the report URL from the browser address bar.');
    }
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
                <p className="font-semibold text-emerald-300">Shareable report link generated.</p>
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
    <div className="tt-shell min-h-screen bg-slate-950 text-slate-100">
      <aside className="tt-sidebar hidden md:flex" aria-label="Main navigation">
        <div className="tt-sidebar-brand" aria-label="TokenTrim by Meterline">
          <div className="tt-sidebar-logo"><Zap className="w-5 h-5" /></div>
        </div>
        <nav className="tt-sidebar-nav">
          <button
            type="button"
            aria-label="Workload editor"
            title="Workload editor"
            onClick={() => { setShowResults(false); document.getElementById('workload-editor')?.scrollIntoView({ behavior: 'smooth' }); }}
            className={`tt-nav-button ${showResults ? '' : 'active'}`}
          >
            <Layers className="w-5 h-5" />
          </button>
          <button
            type="button"
            aria-label="Savings results"
            title="Savings results"
            onClick={() => { setShowResults(true); window.setTimeout(() => document.getElementById('results-dashboard')?.scrollIntoView({ behavior: 'smooth' }), 50); }}
            className={`tt-nav-button ${showResults ? 'active' : ''}`}
          >
            <DollarSign className="w-5 h-5" />
          </button>
          <button
            type="button"
            aria-label="Methodology"
            title="Methodology"
            onClick={() => setShowMethodology(true)}
            className="tt-nav-button"
          >
            <Info className="w-5 h-5" />
          </button>
        </nav>
        <div className="tt-sidebar-bottom">
          <ShieldCheck className="w-5 h-5" />
          <span>SAFE</span>
        </div>
      </aside>
      <main className="tt-main">
      <div className="tt-content max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* 1. HEADER & CONTROLS */}
        <header className="tt-topbar space-y-5 border-b border-slate-800 pb-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-400">
                <Zap className="w-3.5 h-3.5" /> TokenTrim by Meterline
              </div>
              <h1 className="tt-page-title text-3xl font-bold tracking-tight text-white mt-1">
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
          <section className="tt-intake-card bg-slate-900 border border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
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

            <form onSubmit={handlePlainEnglishSubmit} className="tt-intake-form space-y-3">
              <textarea
                rows={1}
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
        <section id="workload-editor" className="tt-workloads-section space-y-4">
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
                className="tt-workload-card bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4"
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
          <section id="results-dashboard" className="tt-results space-y-8 border-t border-slate-800 pt-8">
            <div className="tt-results-heading flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="tt-eyebrow">AUDIT OVERVIEW</p>
                <h2 className="text-2xl font-bold text-white">Deterministic Savings Results</h2>
                <p className="text-sm text-slate-400 mt-1">A workload-by-workload view of current and optimized monthly spend.</p>
              </div>
              <button type="button" onClick={handleShareReport} className="tt-share-button inline-flex items-center justify-center gap-2">
                <Share2 className="w-4 h-4" /> Share Report
              </button>
            </div>
            {/* Headline KPI Cards */}
            <div className="tt-kpi-grid grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
              <div className="tt-kpi-card">
                <p className="tt-kpi-label">Total Spend</p>
                <p className="tt-kpi-value">${report.totalCurrentMonthly.toLocaleString()}</p>
                <p className="tt-kpi-foot">${(report.totalCurrentMonthly * 12).toLocaleString()} annualized</p>
              </div>
              <div className="tt-kpi-card">
                <p className="tt-kpi-label">Optimized Spend</p>
                <p className="tt-kpi-value text-emerald-300">${report.totalWithMeterlineMonthly.toLocaleString()}</p>
                <p className="tt-kpi-foot">${report.totalOptimizedMonthly.toLocaleString()} before Meterline rate</p>
              </div>
              <div className="tt-kpi-card tt-kpi-highlight">
                <p className="tt-kpi-label">Total Savings</p>
                <p className="tt-kpi-value text-emerald-300">${report.totalMonthlySavings.toLocaleString()}<span className="text-sm font-semibold text-emerald-200"> /mo</span></p>
                <p className="tt-kpi-foot">${report.annualSavingsWithMeterline.toLocaleString()} projected annually</p>
              </div>
              <div className="tt-kpi-card">
                <p className="tt-kpi-label">Efficiency Gain</p>
                <p className="tt-kpi-value text-sky-300">{efficiencyGain.toFixed(1)}%</p>
                <p className="tt-kpi-foot">{cacheablePrefixShare}% of input tokens are repeated-prefix candidates</p>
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

            {/* Current vs optimized spend chart */}
            <div className="tt-chart-card bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <div>
                  <p className="tt-eyebrow">WORKLOAD INPUT</p>
                  <h3 className="text-base font-semibold text-white">Current vs optimized spend</h3>
                </div>
                <span className="text-xs text-slate-400">USD / month · by workload</span>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={spendComparisonData} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                    <defs>
                      <linearGradient id="ttCurrentFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#fb7185" stopOpacity={0.30} />
                        <stop offset="95%" stopColor="#fb7185" stopOpacity={0.015} />
                      </linearGradient>
                      <linearGradient id="ttOptimizedFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10b981" stopOpacity={0.30} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.015} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 5" stroke="#1e2a3a" vertical={false} />
                    <XAxis dataKey="name" stroke="#718096" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#718096" fontSize={11} tickFormatter={(value) => `$${Number(value).toLocaleString()}`} tickLine={false} axisLine={false} />
                    <Tooltip
                      formatter={(value, name) => [`$${Number(value).toLocaleString()}/mo`, name === 'current' ? 'Current spend' : 'Optimized spend']}
                      contentStyle={{ backgroundColor: '#0b1626', borderColor: '#26384d', borderRadius: '12px', color: '#f8fafc' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} />
                    <Area type="monotone" dataKey="current" name="Current spend" stroke="#fb7185" strokeWidth={2.5} fill="url(#ttCurrentFill)" activeDot={{ r: 4 }} />
                    <Area type="monotone" dataKey="optimized" name="Optimized spend" stroke="#10b981" strokeWidth={2.5} fill="url(#ttOptimizedFill)" activeDot={{ r: 4 }} />
                  </AreaChart>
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
      {showShareModal && (
        <div className="tt-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setShowShareModal(false);
        }}>
          <section className="tt-share-modal" role="dialog" aria-modal="true" aria-labelledby="tt-share-title">
            <div className="tt-modal-heading">
              <div>
                <p className="tt-eyebrow">TOKEN TRIM · METERLINE</p>
                <h2 id="tt-share-title" className="text-xl font-semibold text-white">Shareable Cost Audit Report</h2>
              </div>
              <button type="button" aria-label="Close share dialog" className="tt-modal-close" onClick={() => setShowShareModal(false)}>
                <span>×</span>
              </button>
            </div>
            <div className="tt-share-preview">
              <div className="tt-share-preview-copy">
                <span className="tt-kpi-label">REPORT SUMMARY</span>
                <strong>{efficiencyGain.toFixed(1)}% savings</strong>
                <span>${report.totalMonthlySavings.toLocaleString()}/mo estimated · {report.lines.length} workloads</span>
              </div>
              <div className="tt-share-preview-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={spendComparisonData}>
                    <defs>
                      <linearGradient id="ttModalCurrent" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#fb7185" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#fb7185" stopOpacity={0.01} />
                      </linearGradient>
                      <linearGradient id="ttModalOptimized" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#10b981" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <Area type="monotone" dataKey="current" stroke="#fb7185" strokeWidth={2} fill="url(#ttModalCurrent)" />
                    <Area type="monotone" dataKey="optimized" stroke="#10b981" strokeWidth={2} fill="url(#ttModalOptimized)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
            <button type="button" onClick={handleCopyLink} className="tt-copy-link-button">
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied!' : 'Copy Link'}
            </button>
            <p className="text-xs text-slate-500 text-center">Email and company details are not included in this public report URL.</p>
          </section>
        </div>
      )}
      </div>
      </main>
    </div>
  );
}