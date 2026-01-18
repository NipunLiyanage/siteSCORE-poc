'use client';

import { useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'grace.welcomeTour.v1';

type WelcomeSlide = {
  title: string;
  subtitle?: string;
  body: string;
  bullets?: string[];
  kpis?: WelcomeKpi[];
};

type WelcomeKpi = {
  label: string;
  value: string;
  hint?: string;
  tone?: 'neutral' | 'good' | 'bad';
};

export default function WelcomeTourModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const slides: WelcomeSlide[] = useMemo(
    () => [
      {
        title: 'Hey Marketer',
        subtitle: 'Quick tagline check',
        body: '',
        bullets: [],
      },
      {
        title: 'Multi-agent benchmark engine',
        subtitle: 'See how you stack up',
        body: 'We pull competitor taglines and score them side-by-side—so you instantly know if you’re ahead.',
        bullets: [],
      },
      {
        title: 'Next: which dimensions are they winning?',
        body: 'Let’s see which dimensions we should analyze first.',
        kpis: [
          { label: 'Clarity • My Brand', value: '6.1', hint: 'Behind', tone: 'bad' },
          { label: 'Clarity • Competitor', value: '8.3', hint: 'Ahead', tone: 'good' },
          { label: 'Memorability • My Brand', value: '6.4', hint: 'Behind', tone: 'bad' },
          { label: 'Memorability • Competitor', value: '8.0', hint: 'Ahead', tone: 'good' },
          { label: 'Actionability • My Brand', value: '5.8', hint: 'Behind', tone: 'bad' },
          { label: 'Actionability • Competitor', value: '7.7', hint: 'Ahead', tone: 'good' },
          { label: 'Differentiation • My Brand', value: '5.9', hint: 'Behind', tone: 'bad' },
          { label: 'Differentiation • Competitor', value: '8.2', hint: 'Ahead', tone: 'good' },
        ],
        bullets: [
          'Find the biggest gaps (fast wins)',
          'Pick the best dimensions to improve first',
        ],
      },
      {
        title: 'Improve → rescore → win',
        subtitle: 'Numbers update instantly',
        body: '',
        bullets: [],
      },
      {
        title: 'Lead the market',
        subtitle: 'Ready to explore the multi-agent benchmark engine?',
        body: '',
        bullets: [],
      },
    ],
    []
  );

  const [step, setStep] = useState(0);
  const [dontShowAgain, setDontShowAgain] = useState(true);

  useEffect(() => {
    if (!isOpen) {
      setStep(0);
    }
  }, [isOpen]);

  const slide = slides[step];
  const isFirst = step === 0;
  const isLast = step === slides.length - 1;

  const handleClose = () => {
    try {
      if (dontShowAgain) {
        localStorage.setItem(STORAGE_KEY, 'seen');
      }
    } catch {
      // ignore
    }
    onClose();
  };

  const handleFinish = () => {
    handleClose();
  };

  if (!isOpen) return null;

  const kpiToneClasses = (tone: WelcomeKpi['tone']) => {
    switch (tone) {
      case 'good':
        return 'border-emerald-200 bg-emerald-50 text-emerald-900';
      case 'bad':
        return 'border-rose-200 bg-rose-50 text-rose-900';
      default:
        return 'border-slate-200 bg-slate-50 text-slate-900';
    }
  };

  const showComparisonMock = step === 1;

  const stepOneDimensions = [
    { name: 'Differentiation', my: 5.9, competitor: 8.2 },
    { name: 'Clarity', my: 6.1, competitor: 8.3 },
    { name: 'Actionability', my: 5.8, competitor: 7.7 },
    { name: 'Memorability', my: 6.4, competitor: 8.0 },
  ]
    .map((d) => ({ ...d, gap: d.competitor - d.my }))
    .sort((a, b) => b.gap - a.gap);

  const stepOneDimensionGrid = (
    <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Pick dimensions</p>
          <p className="mt-1 text-sm font-bold text-slate-900">
            Where is the competitor winning?
          </p>
          <p className="mt-1 text-xs text-slate-600">We surface the biggest gaps first.</p>
        </div>
        <span className="rounded-full bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white">
          Top gaps
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        {stepOneDimensions.slice(0, 4).map((d) => {
          const max = Math.max(d.my, d.competitor, 10);
          const myPct = Math.max(0, Math.min(100, (d.my / max) * 100));
          const competitorPct = Math.max(0, Math.min(100, (d.competitor / max) * 100));
          return (
            <div key={d.name} className="h-full rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-base font-bold text-slate-900">{d.name}</p>
                <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-white">
                  Competitor +{d.gap.toFixed(1)}
                </span>
              </div>

              <div className="mt-4 space-y-3">
                <div className="grid grid-cols-[92px_1fr_44px] items-center gap-3">
                  <span className="text-xs font-semibold text-slate-600">My Brand</span>
                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-rose-500" style={{ width: `${myPct}%` }} />
                  </div>
                  <span className="text-right text-xs font-bold text-slate-900">{d.my.toFixed(1)}</span>
                </div>

                <div className="grid grid-cols-[92px_1fr_44px] items-center gap-3">
                  <span className="text-xs font-semibold text-slate-600">Competitor</span>
                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-emerald-500" style={{ width: `${competitorPct}%` }} />
                  </div>
                  <span className="text-right text-xs font-bold text-slate-900">{d.competitor.toFixed(1)}</span>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                <p className="text-[11px] font-semibold text-slate-700">Recommendation</p>
                <p className="mt-0.5 text-[11px] text-slate-600">
                  Improve {d.name.toLowerCase()} first.
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const comparisonMock = (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="space-y-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
          <p className="text-[11px] font-semibold text-slate-600">Your tagline</p>
          <p className="mt-1 text-base font-bold leading-snug text-slate-900">“Make your break better.”</p>
          <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-800">
            <span className="opacity-80">Estimated score</span>
            <span className="font-bold">6.1</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
          <p className="text-[11px] font-semibold text-slate-600">Competitor tagline</p>
          <p className="mt-1 text-base font-bold leading-snug text-slate-900">“Crisp wafer. Smooth chocolate. Instant reset.”</p>
          <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
            <span className="opacity-80">Estimated score</span>
            <span className="font-bold">8.3</span>
          </div>
        </div>

        <div className="rounded-xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white px-3 py-3">
          <p className="text-sm font-bold text-amber-900">How to make this better?</p>
          <p className="mt-1 text-base font-bold text-slate-900">Stuck at this point?</p>
        </div>
      </div>
    </div>
  );

  const benchmarkIntro = (
    <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-5">
      <p className="text-sm font-semibold text-slate-700">Instant benchmark</p>
      <p className="mt-1 text-xl font-bold tracking-tight text-slate-900">You vs competitor (scored)</p>
      <p className="mt-2 text-sm text-slate-700">Same scoring engine. Same scale. Clear winner.</p>
    </div>
  );

  const improveMock = (
    <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Next action</p>
          <p className="mt-1 text-xl font-bold tracking-tight text-slate-900">Let’s improve Clarity first</p>
          <p className="mt-2 text-sm text-slate-700">Pick a rewrite. We rescore instantly.</p>
        </div>
        <span className="rounded-full bg-blue-600 px-3 py-1 text-[11px] font-semibold text-white shadow-sm">Improve: Clarity</span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold text-slate-600">Suggested rewrite</p>

          <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
            <p className="text-[11px] font-semibold text-slate-600">Before</p>
            <p className="mt-1 text-base font-bold leading-snug text-slate-900">“Have a break, have a KitKat.”</p>
          </div>

          <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-3">
            <p className="text-[11px] font-semibold text-emerald-800">After (clearer)</p>
            <p className="mt-1 text-base font-bold leading-snug text-slate-900">
              “<span className="rounded bg-emerald-200/70 px-1">Take</span> a break. <span className="rounded bg-emerald-200/70 px-1">Grab</span> a <span className="rounded bg-emerald-200/70 px-1">KitKat</span>.”
            </p>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2">
              <p className="text-[11px] font-semibold text-rose-900">Dropped</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-rose-800 line-through">Have</span>
                <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-rose-800 line-through">have</span>
              </div>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2">
              <p className="text-[11px] font-semibold text-emerald-900">Added</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-emerald-800">Take</span>
                <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-emerald-800">Grab</span>
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
              +1.9 lift
            </span>
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
              New avg: 8.4
            </span>
            <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
              Trade-offs possible
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-slate-900">Before vs After</p>
            <span className="text-xs font-semibold text-slate-500">Same scale (0–10)</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs font-semibold text-slate-600">Before</p>
              <p className="mt-1 text-2xl font-extrabold text-rose-600">6.1</p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
              <p className="text-xs font-semibold text-emerald-800">After</p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-700">8.4</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const finalHero = (
    <div className="rounded-2xl border border-slate-200 bg-[radial-gradient(1200px_circle_at_0%_0%,rgba(37,99,235,0.18),transparent_45%),radial-gradient(900px_circle_at_100%_0%,rgba(147,51,234,0.14),transparent_40%)] p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Final step</p>
          <p className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">Lead the market</p>
          <p className="mt-2 text-sm text-slate-700">
            Ready to explore the multi-agent benchmark engine and get ahead of competitors?
          </p>
        </div>
        <span className="rounded-full bg-slate-900 px-3 py-1 text-[11px] font-semibold text-white">Go</span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-600">Benchmark</p>
          <p className="mt-1 text-sm font-bold text-slate-900">Competitor vs you</p>
          <p className="mt-1 text-xs text-slate-600">Clear gaps and winners.</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-600">Improve</p>
          <p className="mt-1 text-sm font-bold text-slate-900">Rewrite + rescore</p>
          <p className="mt-1 text-xs text-slate-600">Watch the lift instantly.</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-600">Remember</p>
          <p className="mt-1 text-sm font-bold text-slate-900">Store what works</p>
          <p className="mt-1 text-xs text-slate-600">Agentic memory for teams.</p>
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-4">
        <p className="text-sm font-bold text-emerald-900">Let’s get ahead.</p>
        <p className="mt-1 text-sm text-slate-800">Click the button below to start benchmarking.</p>
      </div>
    </div>
  );

  const introHero = (
    <div className="rounded-2xl border border-slate-200 bg-[radial-gradient(1200px_circle_at_0%_0%,rgba(37,99,235,0.16),transparent_45%),radial-gradient(900px_circle_at_100%_0%,rgba(147,51,234,0.14),transparent_40%)] p-6">
      <div className="flex flex-col gap-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Just created</p>
            <p className="mt-1 text-lg font-bold text-slate-900">A tagline for your Nestlé product — KitKat</p>
          </div>
          <span className="rounded-full bg-blue-600 px-3 py-1 text-[11px] font-semibold text-white shadow-sm">
            New
          </span>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Your tagline</p>
          <p className="mt-2 text-xl font-bold leading-snug text-slate-900">“Have a KitKat, have a break.”</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">Curious how good this is?</span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">Good enough to challenge competitors?</span>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-5">
          <p className="text-sm font-bold text-emerald-900">We’ve got you covered.</p>
          <p className="mt-1 text-sm text-slate-800">
            We’ll score it, show where competitors win, and generate rewrites that lift the numbers.
          </p>
          <p className="mt-3 text-xs font-semibold text-slate-600">Click Next to see the benchmark.</p>
        </div>
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="border-b border-slate-200 px-6 py-5 bg-[radial-gradient(1200px_circle_at_0%_0%,rgba(37,99,235,0.18),transparent_45%),radial-gradient(900px_circle_at_100%_0%,rgba(147,51,234,0.14),transparent_40%)]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M12 2l2.4 5.2L20 9l-4 4.1.9 5.9L12 16.9 7.1 19 8 13.1 4 9l5.6-1.8L12 2z"
                      fill="currentColor"
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Welcome tour</p>
                  <p className="text-xs text-slate-500">Step {step + 1} of {slides.length}</p>
                </div>
              </div>

              <h2
                className={
                  step === 1
                    ? 'mt-3 text-3xl font-bold tracking-tight text-slate-900'
                    : 'mt-3 text-2xl font-bold text-slate-900'
                }
              >
                {slide.title}
              </h2>
              {slide.subtitle && (
                <div className="mt-2">
                  <span
                    className={
                      step === 1
                        ? 'inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-sm font-semibold text-blue-900 shadow-sm'
                        : 'inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-900 shadow-sm'
                    }
                  >
                    {slide.subtitle}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Body */}
        <div className={step === 1 ? 'px-6 py-3' : 'px-6 py-5'}>
          <div
            className={
              step <= 4
                ? `grid grid-cols-1 ${step === 1 ? 'gap-3' : 'gap-5'}`
                : `grid grid-cols-1 gap-5 sm:grid-cols-2`
            }
          >
            {/* Left: narrative */}
            {step >= 5 && (
              <div>
                {slide.body && <p className="text-sm leading-6 text-slate-800">{slide.body}</p>}

                {slide.bullets && slide.bullets.length > 0 && (
                  <ul className={slide.body ? 'mt-4 space-y-2' : 'space-y-2'}>
                    {slide.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2 text-sm text-slate-800">
                        <span className="mt-0.5 inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-blue-600/10 text-blue-700">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </span>
                        <span className="leading-6">{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Right: KPI / mock */}
            <div
              className={
                step <= 4
                  ? 'p-0'
                  : 'rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4'
              }
            >
              {step === 2 ? (
                stepOneDimensionGrid
              ) : null}
              {slide.kpis && slide.kpis.length > 0 && step >= 3 ? (
                <>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Example metrics</p>
                  <div className="mt-3 grid grid-cols-1 gap-3">
                    {slide.kpis.map((k) => (
                      <div
                        key={k.label}
                        className={`rounded-xl border px-3 py-3 ${kpiToneClasses(k.tone ?? 'neutral')}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide opacity-80">{k.label}</p>
                            {k.hint && <p className="mt-1 text-xs opacity-80">{k.hint}</p>}
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold leading-none">{k.value}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  {step === 0 ? (
                    <>{introHero}</>
                  ) : showComparisonMock ? (
                    <>
                      {benchmarkIntro}
                      <div className="mt-4" />
                      {comparisonMock}
                    </>
                  ) : step === 2 ? (
                    <></>
                  ) : step === 3 ? (
                    <>{improveMock}</>
                  ) : step === 4 ? (
                    <>{finalHero}</>
                  ) : (
                    <>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">What you’ll do here</p>
                      <div className="mt-3 space-y-2">
                        <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                          <p className="text-xs font-semibold text-slate-800">1) Compare</p>
                          <p className="text-xs text-slate-600 mt-0.5">See content vs competitors with scores.</p>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                          <p className="text-xs font-semibold text-slate-800">2) Improve</p>
                          <p className="text-xs text-slate-600 mt-0.5">Ask for an improvement and pick a rewrite.</p>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                          <p className="text-xs font-semibold text-slate-800">3) Remember</p>
                          <p className="text-xs text-slate-600 mt-0.5">Store guidelines in agentic memory.</p>
                        </div>
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          </div>

          <div className={`${step === 1 ? 'mt-3' : 'mt-6'} flex items-center justify-between`}>
            <div className="flex items-center gap-2">
              {slides.map((_, i) => (
                <div
                  key={i}
                  className={`h-2 rounded-full transition-all ${
                    i === step ? 'w-6 bg-blue-600' : 'w-2 bg-slate-300'
                  }`}
                />
              ))}
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-600 select-none">
              <input
                type="checkbox"
                checked={dontShowAgain}
                onChange={(e) => setDontShowAgain(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              Don’t show again
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 px-6 py-4 bg-white">
          <div className="flex items-center justify-between gap-3">
            <button
              onClick={handleClose}
              className="text-sm font-semibold text-slate-600 hover:text-slate-900"
            >
              Skip
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                disabled={isFirst}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Back
              </button>
              {isLast ? (
                <button
                  onClick={handleFinish}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Lead the market
                </button>
              ) : (
                <button
                  onClick={() => setStep((s) => Math.min(slides.length - 1, s + 1))}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Next
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Overlay */}
      <div className="fixed inset-0 -z-10 bg-slate-900/40 backdrop-blur-[2px]" />
    </div>
  );
}

export function shouldShowWelcomeTour(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'seen';
  } catch {
    return true;
  }
}
