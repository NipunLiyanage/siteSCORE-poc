'use client';

interface FeedbackItem {
  id: string;
  action: string;
  dimension?: string;
  timestamp: Date;
}

interface AgenticFeedbackProps {
  feedbackItems: FeedbackItem[];
}

export default function AgenticFeedback({ feedbackItems }: AgenticFeedbackProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="border-b border-slate-200 px-5 py-4">
        <h2 className="text-lg font-semibold text-slate-900">Agentic Feedback Highlights</h2>
        <p className="mt-1 text-sm text-slate-600">Recent improvements and changes</p>
      </div>

      {/* Feedback List */}
      <div className="px-5 py-4">
        {feedbackItems.length === 0 ? (
          <div className="text-center py-6">
            <p className="text-sm text-slate-500">No improvements yet. Try asking the chat assistant to improve specific dimensions!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {feedbackItems.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-3 rounded-lg border border-green-100 bg-green-50 p-3"
              >
                <div className="flex-shrink-0">
                  <svg
                    className="h-5 w-5 text-green-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-900">{item.action}</p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    {item.timestamp.toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
