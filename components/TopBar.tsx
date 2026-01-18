import Image from 'next/image';

interface TopBarProps {
  activeTab: 'tagline' | 'description' | 'value-prop' | 'agentic-admin';
  onTabChange: (tab: 'tagline' | 'description' | 'value-prop' | 'agentic-admin') => void;
}

export default function TopBar({ activeTab, onTabChange }: TopBarProps) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-4">
          <Image
            src="/images/sitecore.png"
            alt="Sitecore Logo"
            width={120}
            height={40}
            priority
            className="h-8 w-auto opacity-85"
          />
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center rounded-2xl bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-600 px-4 py-2.5 text-base font-extrabold tracking-[0.14em] text-white shadow-md ring-1 ring-black/5">
              AXP
            </span>
            <div className="leading-tight">
              <h1 className="text-lg font-semibold tracking-tight text-slate-900">Content Analyser</h1>
              <p className="mt-1 text-sm font-semibold tracking-wide text-slate-600">Benchmark • Improve • Track</p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
          <button
            onClick={() => onTabChange('tagline')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === 'tagline'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Tagline
          </button>
          <button
            onClick={() => onTabChange('description')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === 'description'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Description
          </button>
          <button
            onClick={() => onTabChange('value-prop')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === 'value-prop'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Value Proposition
          </button>

          <button
            onClick={() => onTabChange('agentic-admin')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
              activeTab === 'agentic-admin'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Agentic Administration
          </button>
        </div>

        <div className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
          Demo Mode
        </div>
      </div>
    </header>
  );
}
