'use client';

import { useState } from 'react';

interface Dimension {
  key: string;
  label: string;
}

interface DimensionAgentProps {
  dimensions: Dimension[];
  onDimensionsChange: (newDimensions: Dimension[]) => void;
  myBrandScores?: Record<string, number>;
  competitorScores?: Record<string, number>;
}

export default function DimensionAgent({ dimensions, onDimensionsChange, myBrandScores = {}, competitorScores = {} }: DimensionAgentProps) {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState('');

  // Calculate top 3 gaps
  const dimensionsWithGaps = dimensions
    .map(dim => ({
      ...dim,
      myScore: myBrandScores[dim.key] || 0,
      competitorScore: competitorScores[dim.key] || 0,
      gap: (competitorScores[dim.key] || 0) - (myBrandScores[dim.key] || 0),
    }))
    .sort((a, b) => b.gap - a.gap)
    .slice(0, 3);

  const dimensionPresets: { [key: string]: Dimension[] } = {
    youth: [
      { key: 'trendiness', label: 'Trendiness' },
      { key: 'relatability', label: 'Relatability' },
      { key: 'authenticity', label: 'Authenticity' },
      { key: 'energy', label: 'Energy' },
    ],
    professional: [
      { key: 'credibility', label: 'Credibility' },
      { key: 'professionalism', label: 'Professionalism' },
      { key: 'trustworthiness', label: 'Trustworthiness' },
      { key: 'clarity', label: 'Clarity' },
    ],
    emotional: [
      { key: 'emotional_appeal', label: 'Emotional Appeal' },
      { key: 'warmth', label: 'Warmth' },
      { key: 'inspiration', label: 'Inspiration' },
      { key: 'connection', label: 'Connection' },
    ],
    default: [
      { key: 'simplicity', label: 'Simplicity' },
      { key: 'memorability', label: 'Memorability' },
      { key: 'clarity', label: 'Clarity' },
      { key: 'actionability', label: 'Actionability' },
    ],
  };

  const handleSubmit = () => {
    if (!input.trim()) return;

    setIsLoading(true);
    setFeedback('');

    // Simulate AI processing
    setTimeout(() => {
      const lowerInput = input.toLowerCase();
      let newDimensions = dimensions;
      let message = '';

      if (lowerInput.includes('youth') || lowerInput.includes('young')) {
        newDimensions = dimensionPresets.youth;
        message = 'Updated dimensions to focus on youth appeal!';
      } else if (lowerInput.includes('professional') || lowerInput.includes('business')) {
        newDimensions = dimensionPresets.professional;
        message = 'Updated dimensions for professional context!';
      } else if (lowerInput.includes('emotional') || lowerInput.includes('feeling')) {
        newDimensions = dimensionPresets.emotional;
        message = 'Updated dimensions to emphasize emotional impact!';
      } else if (lowerInput.includes('default') || lowerInput.includes('original')) {
        newDimensions = dimensionPresets.default;
        message = 'Restored default dimensions!';
      } else {
        message = 'Try keywords like "youth", "professional", "emotional", or "default" to change dimensions.';
      }

      onDimensionsChange(newDimensions);
      setFeedback(message);
      setInput('');
      setIsLoading(false);
    }, 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="border-b border-slate-200 px-5 py-4">
        <h2 className="text-lg font-semibold text-slate-900">Evaluation Agent</h2>
        <p className="mt-1 text-sm text-slate-600">Top 3 gaps to improve</p>
      </div>

      {/* Top 3 Gaps */}
      {dimensionsWithGaps.length > 0 && dimensionsWithGaps[0].gap > 0 && (
        <div className="border-b border-slate-200 px-5 py-4">
          <div className="space-y-2">
            {dimensionsWithGaps.map((dim, index) => (
              <div key={dim.key} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-700">
                    {index + 1}
                  </span>
                  <span className="text-sm font-medium text-slate-900">{dim.label}</span>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-slate-600">You: {dim.myScore.toFixed(1)}</span>
                  <span className="text-slate-400">vs</span>
                  <span className="text-slate-600">Them: {dim.competitorScore.toFixed(1)}</span>
                  <span className="font-semibold text-red-600">-{dim.gap.toFixed(1)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Current Dimensions */}
      <div className="px-5 py-4">
        <label className="mb-2 block text-xs font-medium text-slate-600">All active dimensions</label>
        <div className="grid grid-cols-2 gap-2">
          {dimensions.map((dimension) => (
            <div
              key={dimension.key}
              className="rounded-lg bg-blue-50 px-3 py-2 text-center text-sm font-medium text-blue-700"
            >
              {dimension.label}
            </div>
          ))}
        </div>
      </div>

      {/* Feedback Message */}
      {feedback && (
        <div className="px-5">
          <div className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
            {feedback}
          </div>
        </div>
      )}

      {/* Dimension Agent Input */}
      <div className="border-t border-slate-200 px-5 py-4">
        <label className="mb-2 block text-xs font-medium text-slate-600">
          Dimension Agent - Request new dimensions
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="e.g., 'dimensions suitable for youth'"
            className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            disabled={isLoading}
          />
          <button
            onClick={handleSubmit}
            disabled={isLoading || !input.trim()}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? '...' : 'Update'}
          </button>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Try: "youth", "professional", "emotional", or "default"
        </p>
      </div>
    </div>
  );
}
