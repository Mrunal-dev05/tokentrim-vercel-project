import test from 'node:test';
import assert from 'node:assert/strict';
import { MODELS, rawMonthlyCost, optimizeWorkloadLine, generateFullReport, validateExtractedPayload } from '../src/lib/costEngine.js';

const gpt4o=MODELS.find(m=>m.id==='openai-gpt-6.2-sol');
const line=(overrides={})=>({id:'test',label:'Support assistant',modelId:'openai-gpt-6.2-sol',monthlyRequests:1_000,avgInputTokens:1_000,avgOutputTokens:500,taskType:'chat',qualityRequirement:'must stay frontier',repeatedPrefixShare:0,batchEligibleShare:0,inferredFields:[],...overrides});

test('calculates input and output token cost per million tokens',()=>assert.equal(rawMonthlyCost(gpt4o,1_000,1_000,500),7));
test('model downgrade respects the minimum task-quality rank',()=>{
 const r=optimizeWorkloadLine(line({qualityRequirement:'good enough is fine'}));
 assert.ok(r.recommendedModel.taskRanks.chat>=2);
 assert.ok(r.currentMonthlyCost>r.optimizedMonthlyCost);
});
test('prompt caching uses the selected model after downgrade',()=>{
 const r=optimizeWorkloadLine(line({avgInputTokens:10_000,avgOutputTokens:1_000,repeatedPrefixShare:.5}));
 assert.equal(r.recommendedModel.id,'groq-openai-gpt-oss-120b');
 assert.equal(r.breakdown.cachingSavings,0.8);
});
test('batch savings apply only to eligible post-cache spend',()=>{
 const r=optimizeWorkloadLine(line({avgInputTokens:10_000,avgOutputTokens:1_000,batchEligibleShare:.4}));
 const m=r.recommendedModel, postCache=rawMonthlyCost(m,1_000,10_000,1_000);
 assert.equal(r.breakdown.batchSavings,Number((postCache*.4*m.batchDiscount).toFixed(2)));
});
test('frontier-only workloads do not receive routing savings',()=>{
 const r=optimizeWorkloadLine(line({avgInputTokens:10_000,avgOutputTokens:1_000}));
 assert.equal(r.breakdown.routingSavings,0);
});
test('code-generation workloads are excluded from routing',()=>{
 const r=optimizeWorkloadLine(line({taskType:'code generation',qualityRequirement:'good enough is fine'}));
 assert.equal(r.breakdown.routingSavings,0);
});
test('sequential optimization levers are not double-counted',()=>{
 const r=optimizeWorkloadLine(line({avgInputTokens:10_000,avgOutputTokens:1_000,repeatedPrefixShare:.5,batchEligibleShare:.4}));
 const attributed=Object.values(r.breakdown).reduce((sum,n)=>sum+n,0);
 assert.ok(Math.abs(attributed-(r.currentMonthlyCost-r.withMeterlineMonthlyCost))<.03);
});
test('report totals aggregate workload lines and annualize savings',()=>{
 const r=generateFullReport([line(),line({id:'line-2',label:'Summarizer',modelId:'anthropic-claude-sonnet-5-5',taskType:'summarisation',monthlyRequests:2_000})]);
 assert.equal(r.totalCurrentMonthly,Number(r.lines.reduce((s,x)=>s+x.currentMonthlyCost,0).toFixed(2)));
 assert.equal(r.annualSavingsWithMeterline,Number((r.totalMonthlySavings*12).toFixed(2)));
 assert.ok(['high_savings','moderate_savings','already_efficient'].includes(r.status));
});
test('intake validation rejects missing, empty, and malformed arrays',()=>{
 assert.equal(validateExtractedPayload(null),null);
 assert.equal(validateExtractedPayload({}),null);
 assert.equal(validateExtractedPayload({lines:[]}),null);
 assert.equal(validateExtractedPayload({lines:[null]}),null);
});
test('intake validation normalizes unknown values and clamps numeric fields',()=>{
 const [x]=validateExtractedPayload({lines:[{label:'  '+'x'.repeat(100),modelId:'unknown',monthlyRequests:2_000_000_000,avgInputTokens:0,avgOutputTokens:900_000,taskType:'unknown',qualityRequirement:'unknown',repeatedPrefixShare:1.5,batchEligibleShare:-.5,inferredFields:['avgInputTokens',7]}]});
 assert.equal(x.label.length,80);assert.equal(x.modelId,'openai-gpt-6.3-astra');assert.equal(x.monthlyRequests,1_000_000_000);
 assert.equal(x.avgInputTokens,1_000);assert.equal(x.avgOutputTokens,500_000);assert.equal(x.taskType,'chat');
 assert.equal(x.qualityRequirement,'good enough is fine');assert.equal(x.repeatedPrefixShare,1);assert.equal(x.batchEligibleShare,0);
 assert.deepEqual(x.inferredFields,['avgInputTokens']);
});
test('intake validation processes no more than ten workload lines',()=>{
 const lines=Array.from({length:12},(_,i)=>({label:`Workload ${i+1}`,modelId:'openai-gpt-6.2-sol',monthlyRequests:1_000,avgInputTokens:500,avgOutputTokens:100,taskType:'chat',qualityRequirement:'good enough is fine',repeatedPrefixShare:.1,batchEligibleShare:0,inferredFields:[]}));
 assert.equal(validateExtractedPayload({lines}).length,10);
});


test('current catalogue has 17 entries across the six assignment providers', () => {
  assert.equal(MODELS.length, 17);
  assert.deepEqual(
    [...new Set(MODELS.map((model) => model.provider))].sort(),
    ['Anthropic', 'DeepSeek', 'Google', 'Groq (open-weight)', 'Mistral', 'OpenAI']
  );
});

test('catalogue does not invent a third DeepSeek API model and labels Groq preview', () => {
  assert.equal(MODELS.filter((model) => model.provider === 'DeepSeek').length, 2);
  const qwen = MODELS.find((model) => model.id === 'groq-qwen-qwen3.8-27b');
  assert.equal(qwen.availability, 'preview');
});
