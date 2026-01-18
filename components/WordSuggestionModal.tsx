'use client';

interface WordSuggestion {
  id: string;
  tagline: string;
  wordsAdded: string[];
  wordsRemoved: string[];
  estimatedScore: number;
}

interface WordSuggestionModalProps {
  dimension: string;
  currentTagline: string;
  suggestions: WordSuggestion[];
  onSelect: (suggestion: WordSuggestion) => void;
  onCancel: () => void;
}

export default function WordSuggestionModal({
  dimension,
  currentTagline,
  suggestions,
  onSelect,
  onCancel,
}: WordSuggestionModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={onCancel}>
      <div className="max-h-[80vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-xl font-bold text-slate-900">
            Improve {dimension} Score
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Select a tagline variation below. Each shows estimated score improvement and word changes.
          </p>
        </div>

        {/* Current Tagline */}
        <div className="border-b border-slate-200 bg-slate-50 px-6 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Current Tagline
          </p>
          <p className="mt-1 text-base text-slate-900">{currentTagline}</p>
        </div>

        {/* Suggestions */}
        <div className="space-y-3 px-6 py-4">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion.id}
              onClick={() => onSelect(suggestion)}
              className="w-full rounded-xl border-2 border-slate-200 bg-white p-4 text-left transition-all hover:border-blue-500 hover:shadow-md focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {/* Tagline */}
              <div className="mb-3">
                <p className="text-base font-medium text-slate-900">
                  {suggestion.tagline}
                </p>
              </div>

              {/* Score Badge */}
              <div className="mb-3 flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                  <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Estimated {dimension} Score: {suggestion.estimatedScore.toFixed(1)}
                </span>
              </div>

              {/* Word Changes */}
              <div className="flex flex-wrap gap-2">
                {suggestion.wordsAdded.length > 0 && (
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-medium text-slate-600">Added:</span>
                    {suggestion.wordsAdded.map((word, idx) => (
                      <span
                        key={idx}
                        className="rounded bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700"
                      >
                        +{word}
                      </span>
                    ))}
                  </div>
                )}
                {suggestion.wordsRemoved.length > 0 && (
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-medium text-slate-600">Removed:</span>
                    {suggestion.wordsRemoved.map((word, idx) => (
                      <span
                        key={idx}
                        className="rounded bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700 line-through"
                      >
                        {word}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 px-6 py-4">
          <button
            onClick={onCancel}
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
