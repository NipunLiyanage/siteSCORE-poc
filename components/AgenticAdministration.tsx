'use client';

import { useEffect, useMemo, useState } from 'react';

type AgenticDimensionKey =
  | 'evaluation'
  | 'gold-snippet'
  | 'evaluator-scoring'
  | 'overall-feedback';

type SmallAgentKey =
  | 'DimensionSelector'
  | 'CompetitorRetriever'
  | 'ScoreRationale'
  | 'ScoreNormalizer'
  | 'GoldSnippetGenerator'
  | 'GoldSnippetValidator'
  | 'FeedbackSynthesizer'
  | 'RewriteRecommender';

type BrandContext = {
  company: string;
  brand: string;
  product: string;
};

type AgentSample = {
  id: string;
  agenticDimension: AgenticDimensionKey;
  agent: SmallAgentKey;
  title: string;
  input: string;
  output: string;
};

type MemoryRow = {
  id: string;
  createdAt: string;
  brand: string;
  product: string;
  agenticDimension: AgenticDimensionKey;
  agent: SmallAgentKey;
  feedback: string;
  summaryGuideline: string;
};

const STORAGE_KEY = 'grace.agenticMemory.v1';

function dimensionLabel(key: AgenticDimensionKey): string {
  switch (key) {
    case 'evaluation':
      return 'Evaluation Agentic Dimension';
    case 'gold-snippet':
      return 'Gold Snippet Agentic Dimension';
    case 'evaluator-scoring':
      return 'Evaluator Scoring Agentic Dimension';
    case 'overall-feedback':
      return 'Overall Feedback Improvement Agentic Dimension';
  }
}

function summarizeFeedback(feedback: string): string {
  const cleaned = feedback
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\s([,.;:!?])/g, '$1');

  if (!cleaned) return '';

  const sentences = cleaned.split(/(?<=[.!?])\s+/).filter(Boolean);
  const take = sentences.slice(0, 2).join(' ');

  // Convert to guideline style.
  const prefix = 'Guideline: ';
  const core = take.length > 220 ? `${take.slice(0, 217)}...` : take;
  return `${prefix}${core}`;
}

function loadMemory(): MemoryRow[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as MemoryRow[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveMemory(rows: MemoryRow[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
}

export default function AgenticAdministration({ brandContext }: { brandContext: BrandContext }) {
  const samples: AgentSample[] = useMemo(
    () => [
      {
        id: 's1',
        agenticDimension: 'evaluation',
        agent: 'DimensionSelector',
        title: 'Dimension selection for tagline evaluation',
        input: 'Goal: Evaluate tagline for a professional audience',
        output:
          'Selected dimensions: Clarity, Professionalism, Trustworthiness, Credibility. Rationale: aligns with enterprise tone and reduces ambiguity.',
      },
      {
        id: 's2',
        agenticDimension: 'evaluation',
        agent: 'CompetitorRetriever',
        title: 'Competitor set retrieval',
        input: `Brand: ${brandContext.brand}, Product: ${brandContext.product}`,
        output:
          'Retrieved competitor set: Snickers, Cadbury Dairy Milk, Ferrero Rocher. Included for direct snack substitute relevance and share-of-mind overlap.',
      },
      {
        id: 's3',
        agenticDimension: 'evaluator-scoring',
        agent: 'ScoreRationale',
        title: 'Explain why Clarity scored 7.2',
        input: 'Tagline: “Have a break, have a KitKat”',
        output:
          'Clarity rationale: message is simple and direct, but the benefit is implied (break moment) rather than explicit product value; strong recall, moderate specificity.',
      },
      {
        id: 's4',
        agenticDimension: 'evaluator-scoring',
        agent: 'ScoreNormalizer',
        title: 'Normalize dimension scores across brands',
        input: 'Raw scores: brand vs competitor',
        output:
          'Applied calibration curve to reduce score inflation; kept relative ordering; flagged dimensions with high variance for manual review.',
      },
      {
        id: 's5',
        agenticDimension: 'gold-snippet',
        agent: 'GoldSnippetGenerator',
        title: 'Generate gold snippet for marketing reuse',
        input: 'Tagline + product context',
        output:
          'Gold snippet: “Make your break unmistakably better—snap, share, and savor the KitKat moment.”',
      },
      {
        id: 's6',
        agenticDimension: 'gold-snippet',
        agent: 'GoldSnippetValidator',
        title: 'Validate snippet for claims and tone',
        input: 'Proposed snippet',
        output:
          'Validator: No explicit health/functional claims detected. Tone: playful. Suggest removing “better” if strict comparative claims policy applies.',
      },
      {
        id: 's7',
        agenticDimension: 'overall-feedback',
        agent: 'FeedbackSynthesizer',
        title: 'Synthesize user + agent feedback into guidance',
        input: 'User wants higher clarity without losing energy',
        output:
          'Synthesis: Keep the “break” concept but add a concrete benefit cue (crisp, chocolate) in a short phrase; avoid extra clauses that reduce memorability.',
      },
      {
        id: 's8',
        agenticDimension: 'overall-feedback',
        agent: 'RewriteRecommender',
        title: 'Recommend rewrite options',
        input: 'Target: Clarity +0.8, Trendiness -0.3 ok',
        output:
          'Recommendations: 1) “Take a crisp break—KitKat.” 2) “Snap into your break with KitKat.” 3) “Your chocolate break, made clear: KitKat.”',
      },
    ],
    [brandContext.brand, brandContext.product]
  );

  const [selectedDimension, setSelectedDimension] = useState<AgenticDimensionKey>('evaluation');
  const [selectedSampleId, setSelectedSampleId] = useState<string>('s1');
  const [expertFeedback, setExpertFeedback] = useState<string>('');
  const [memory, setMemory] = useState<MemoryRow[]>([]);

  useEffect(() => {
    const existing = loadMemory();
    if (existing.length > 0) {
      setMemory(existing);
      return;
    }

    const seeded: MemoryRow[] = [
      {
        id: 'seed-1',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
        brand: brandContext.brand,
        product: brandContext.product,
        agenticDimension: 'evaluation',
        agent: 'DimensionSelector',
        feedback:
          'For professional audiences, prioritize clarity and credibility. Avoid slang, hashtags, or multi-clause phrasing that can feel informal. Keep the message single-idea and explicit about what the user gets.',
        summaryGuideline:
          'Guideline: For professional audiences, prioritize clarity/credibility; keep single-idea phrasing and avoid slang, hashtags, or multi-clause lines.',
      },
      {
        id: 'seed-2',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
        brand: brandContext.brand,
        product: brandContext.product,
        agenticDimension: 'gold-snippet',
        agent: 'GoldSnippetValidator',
        feedback:
          'Avoid comparative terms like “better” unless policy permits. Prefer neutral benefit language and keep tone aligned to brand voice. Validate for implied health or performance claims.',
        summaryGuideline:
          'Guideline: Avoid comparative terms unless allowed; use neutral benefits, keep brand voice, and validate for implied claims.',
      },
      {
        id: 'seed-3',
        createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
        brand: brandContext.brand,
        product: brandContext.product,
        agenticDimension: 'evaluator-scoring',
        agent: 'ScoreRationale',
        feedback:
          'When explaining scores, include one concrete example from the text and one improvement lever. Keep rationale short, avoid vague words like “strong” without evidence, and stay consistent across dimensions.',
        summaryGuideline:
          'Guideline: Score rationales should cite one concrete example + one improvement lever; avoid vague praise and keep consistent across dimensions.',
      },
    ];

    setMemory(seeded);
    saveMemory(seeded);
  }, []);

  const dimensionSamples = useMemo(
    () => samples.filter((s) => s.agenticDimension === selectedDimension),
    [samples, selectedDimension]
  );

  useEffect(() => {
    // Keep selection valid when switching dimensions
    if (!dimensionSamples.some((s) => s.id === selectedSampleId) && dimensionSamples[0]) {
      setSelectedSampleId(dimensionSamples[0].id);
    }
  }, [dimensionSamples, selectedSampleId]);

  const selectedSample = useMemo(
    () => samples.find((s) => s.id === selectedSampleId) ?? dimensionSamples[0],
    [samples, selectedSampleId, dimensionSamples]
  );

  const summary = useMemo(() => summarizeFeedback(expertFeedback), [expertFeedback]);

  const handleStore = () => {
    const summaryGuideline = summarizeFeedback(expertFeedback);
    if (!selectedSample || !expertFeedback.trim() || !summaryGuideline) return;

    const row: MemoryRow = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      createdAt: new Date().toISOString(),
      brand: brandContext.brand,
      product: brandContext.product,
      agenticDimension: selectedSample.agenticDimension,
      agent: selectedSample.agent,
      feedback: expertFeedback.trim(),
      summaryGuideline,
    };

    const next = [row, ...memory].slice(0, 50);
    setMemory(next);
    saveMemory(next);
    setExpertFeedback('');
  };

  const handleDelete = (id: string) => {
    const next = memory.filter((m) => m.id !== id);
    setMemory(next);
    saveMemory(next);
  };

  const handleClear = () => {
    setMemory([]);
    saveMemory([]);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Left: Dimension + Agent list */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-lg font-semibold text-slate-900">Agentic Administration</h2>
          <p className="mt-1 text-sm text-slate-600">Review agent outputs and store marketing guidelines</p>
        </div>

        <div className="px-5 py-4">
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">Agentic Dimension</label>
          <div className="mt-2 space-y-2">
            {(
              [
                'evaluation',
                'gold-snippet',
                'evaluator-scoring',
                'overall-feedback',
              ] as AgenticDimensionKey[]
            ).map((key) => (
              <button
                key={key}
                onClick={() => setSelectedDimension(key)}
                className={`w-full rounded-xl border px-3 py-2 text-left text-sm transition-all ${
                  selectedDimension === key
                    ? 'border-blue-200 bg-blue-50 text-blue-800'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="font-semibold">{dimensionLabel(key)}</div>
                <div className="text-xs text-slate-500 mt-0.5">{dimensionSamples.length} sample agents</div>
              </button>
            ))}
          </div>

          <div className="mt-5">
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">Agents (samples)</label>
            <div className="mt-2 space-y-2">
              {dimensionSamples.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSelectedSampleId(s.id)}
                  className={`w-full rounded-xl border px-3 py-2 text-left text-sm transition-all ${
                    selectedSampleId === s.id
                      ? 'border-purple-200 bg-purple-50 text-purple-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{s.agent}</span>
                    <span className="text-[11px] text-slate-500">{s.agenticDimension}</span>
                  </div>
                  <div className="mt-1 text-xs text-slate-600">{s.title}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Middle: Sample output + expert feedback */}
      <div className="lg:col-span-2 space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Agent Output</h3>
                <p className="mt-1 text-sm text-slate-600">
                  {brandContext.brand} • {brandContext.product}
                </p>
              </div>
              {selectedSample && (
                <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                  {selectedSample.agenticDimension} / {selectedSample.agent}
                </div>
              )}
            </div>
          </div>

          <div className="px-5 py-4 space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Input</p>
              <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800">
                {selectedSample?.input}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Output</p>
              <div className="mt-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900">
                {selectedSample?.output}
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h3 className="text-lg font-semibold text-slate-900">Marketing Expert Feedback</h3>
            <p className="mt-1 text-sm text-slate-600">
              Provide guidance for this agent’s sample output. We’ll summarize it into a reusable guideline and store it in agentic memory.
            </p>
          </div>

          <div className="px-5 py-4 space-y-3">
            <textarea
              value={expertFeedback}
              onChange={(e) => setExpertFeedback(e.target.value)}
              rows={4}
              placeholder="Example: Prefer benefit-led phrasing; avoid comparative claims; keep under 8 words; maintain brand voice..."
              className="w-full resize-none rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />

            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Summarized guideline</p>
              <p className="mt-1 text-sm text-slate-800">
                {summary || 'Start typing feedback to see a generated guideline summary.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleStore}
                disabled={!expertFeedback.trim() || !selectedSample}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                Store in agentic memory
              </button>
              <button
                onClick={() => setExpertFeedback('')}
                disabled={!expertFeedback.trim()}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Clear
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Agentic Memory (cache table)</h3>
              <p className="mt-1 text-sm text-slate-600">Stored guidelines by brand, product, and agent</p>
            </div>
            <button
              onClick={handleClear}
              disabled={memory.length === 0}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Clear all
            </button>
          </div>

          <div className="px-5 py-4">
            {memory.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center">
                <p className="text-sm text-slate-600">No stored guidelines yet.</p>
                <p className="mt-1 text-xs text-slate-500">Add feedback above and click “Store in agentic memory”.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full border-separate border-spacing-0">
                  <thead>
                    <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <th className="py-2 pr-4">When</th>
                      <th className="py-2 pr-4">Brand</th>
                      <th className="py-2 pr-4">Product</th>
                      <th className="py-2 pr-4">Dimension</th>
                      <th className="py-2 pr-4">Agent</th>
                      <th className="py-2 pr-4">Guideline</th>
                      <th className="py-2 pr-0">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {memory.map((row) => (
                      <tr key={row.id} className="border-t border-slate-200 align-top">
                        <td className="py-3 pr-4 text-xs text-slate-600 whitespace-nowrap">
                          {new Date(row.createdAt).toLocaleString()}
                        </td>
                        <td className="py-3 pr-4 text-sm text-slate-900 whitespace-nowrap">{row.brand}</td>
                        <td className="py-3 pr-4 text-sm text-slate-900 whitespace-nowrap">{row.product}</td>
                        <td className="py-3 pr-4 text-xs text-slate-700 whitespace-nowrap">{row.agenticDimension}</td>
                        <td className="py-3 pr-4 text-xs text-slate-700 whitespace-nowrap">{row.agent}</td>
                        <td className="py-3 pr-4 text-sm text-slate-800 min-w-[420px]">{row.summaryGuideline}</td>
                        <td className="py-3 pr-0">
                          <button
                            onClick={() => handleDelete(row.id)}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
