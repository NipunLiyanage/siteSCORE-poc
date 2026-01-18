'use client';

interface Dimension {
  key: string;
  label: string;
}

interface Scores {
  [key: string]: number;
}

interface ScorePanelProps {
  dimensions: Dimension[];
  myBrandScores: Scores;
  competitorScores: Scores;
  myBrandName: string;
  competitorName: string;
}

function getWinner(myScore: number, competitorScore: number): 'my' | 'competitor' | 'tie' {
  if (Math.abs(myScore - competitorScore) < 0.1) return 'tie';
  return myScore > competitorScore ? 'my' : 'competitor';
}

export default function ScorePanel({
  dimensions,
  myBrandScores,
  competitorScores,
  myBrandName,
  competitorName,
}: ScorePanelProps) {
  const myBrandAvg =
    Object.values(myBrandScores).reduce((a, b) => a + b, 0) / Object.keys(myBrandScores).length;
  const competitorAvg =
    Object.values(competitorScores).reduce((a, b) => a + b, 0) / Object.keys(competitorScores).length;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      {/* Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-slate-900">Evaluation Metrics</h3>
        <p className="mt-1 text-sm text-slate-600">Comparing taglines across key dimensions (0-10 scale)</p>
      </div>

      {/* Vertical Bars */}
      <div className="mb-8">
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
          {dimensions.map((dimension) => {
            const myScore = myBrandScores[dimension.key] || 0;
            const competitorScore = competitorScores[dimension.key] || 0;
            const winner = getWinner(myScore, competitorScore);

            return (
              <div key={dimension.key} className="flex flex-col items-center">
                {/* Label and Winner */}
                <p className="mb-3 text-sm font-medium text-slate-700">{dimension.label}</p>
                <div className="mb-3 flex gap-3">
                  {/* My Brand Bar */}
                  <div className="flex flex-col items-center">
                    <div className="mb-2 flex h-40 items-end gap-0.5">
                      <div
                        className="w-6 rounded-t-lg bg-blue-500 transition-all duration-300"
                        style={{ height: `${(myScore / 10) * 100}%` }}
                        title={`${myBrandName}: ${myScore}`}
                      />
                    </div>
                    <p className="text-xs font-semibold text-blue-600">{myScore.toFixed(1)}</p>
                  </div>

                  {/* Competitor Bar */}
                  <div className="flex flex-col items-center">
                    <div className="mb-2 flex h-40 items-end gap-0.5">
                      <div
                        className="w-6 rounded-t-lg bg-amber-500 transition-all duration-300"
                        style={{ height: `${(competitorScore / 10) * 100}%` }}
                        title={`${competitorName}: ${competitorScore}`}
                      />
                    </div>
                    <p className="text-xs font-semibold text-amber-600">{competitorScore.toFixed(1)}</p>
                  </div>
                </div>

                {/* Winner Badge */}
                <div className="mt-2">
                  {winner === 'my' && (
                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                      {myBrandName}
                    </span>
                  )}
                  {winner === 'competitor' && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                      {competitorName}
                    </span>
                  )}
                  {winner === 'tie' && (
                    <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700">
                      Tie
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Overall Averages */}
      <div className="border-t border-slate-200 pt-5">
        <p className="mb-4 text-sm font-medium text-slate-700">Overall Average Scores</p>
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-lg bg-blue-50 p-4">
            <p className="text-xs text-slate-600">{myBrandName}</p>
            <p className="mt-2 text-3xl font-bold text-blue-600">{myBrandAvg.toFixed(1)}</p>
            <p className="text-xs text-slate-500">out of 10</p>
          </div>
          <div className="rounded-lg bg-amber-50 p-4">
            <p className="text-xs text-slate-600">{competitorName}</p>
            <p className="mt-2 text-3xl font-bold text-amber-600">{competitorAvg.toFixed(1)}</p>
            <p className="text-xs text-slate-500">out of 10</p>
          </div>
        </div>
      </div>
    </div>
  );
}
