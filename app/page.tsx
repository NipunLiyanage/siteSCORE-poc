'use client';

import { useState, useEffect } from 'react';
import TopBar from '@/components/TopBar';
import ChatPanel from '@/components/ChatPanel';
import BrandPanel from '@/components/BrandPanel';
import ScorePanel from '@/components/ScorePanel';
import DimensionAgent from '@/components/DimensionAgent';
import CompetitorCarousel from '@/components/CompetitorCarousel';
import AgenticFeedback from '@/components/AgenticFeedback';
import WordSuggestionModal from '@/components/WordSuggestionModal';
import AgenticAdministration from '@/components/AgenticAdministration';
import WelcomeTourModal, { shouldShowWelcomeTour } from '@/components/WelcomeTourModal';

interface Dimension {
  key: string;
  label: string;
}

interface DemoData {
  myBrand: {
    company: string;
    brand: string;
    product: string;
    tagline: string;
  };
  competitors: CompetitorBrand[];
  evaluation: {
    dimensions: Dimension[];
    scores: {
      myBrand: Record<string, number>;
      competitors: Record<string, number>[];
    };
  };
}

interface CompetitorBrand {
  company: string;
  brand: string;
  product: string;
  taglineFromAgent: string;
  description?: string;
  valueProp?: string;
}

type ContentTab = 'tagline' | 'description' | 'value-prop';
type AppTab = ContentTab | 'agentic-admin';

function isContentTab(tab: AppTab): tab is ContentTab {
  return tab !== 'agentic-admin';
}

export default function Home() {
  const [data, setData] = useState<DemoData | null>(null);
  const [showWelcome, setShowWelcome] = useState(false);
  const [myBrandTagline, setMyBrandTagline] = useState('');
  const [myBrandDescription, setMyBrandDescription] = useState('');
  const [myBrandValueProp, setMyBrandValueProp] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [currentDimensions, setCurrentDimensions] = useState<Dimension[]>([]);
  const [scoresByTab, setScoresByTab] = useState<
    Record<ContentTab, { myBrand: Record<string, number>; competitorByIndex: Record<number, Record<string, number>> }>
  >({
    tagline: { myBrand: {}, competitorByIndex: {} },
    description: { myBrand: {}, competitorByIndex: {} },
    'value-prop': { myBrand: {}, competitorByIndex: {} },
  });
  const [activeTab, setActiveTab] = useState<AppTab>('tagline');
  const [selectedCompetitorIndex, setSelectedCompetitorIndex] = useState(0);
  const [feedbackItems, setFeedbackItems] = useState<Array<{ id: string; action: string; dimension?: string; timestamp: Date }>>([]);
  const [showWordSuggestions, setShowWordSuggestions] = useState(false);
  const [pendingDimension, setPendingDimension] = useState<string | null>(null);
  const [wordSuggestions, setWordSuggestions] = useState<Array<{ id: string; tagline: string; wordsAdded: string[]; wordsRemoved: string[]; estimatedScore: number }>>([]);

  useEffect(() => {
    // Show welcome tour once per browser (localStorage)
    setShowWelcome(shouldShowWelcomeTour());
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/data/demo.json');
        const jsonData = (await response.json()) as DemoData;
        setData(jsonData);
        setMyBrandTagline(jsonData.myBrand.tagline);
        setMyBrandDescription('Crispy wafer with chocolate coating. A perfect snack break.');
        setMyBrandValueProp('Affordable quality chocolate break for everyone');
        setCurrentDimensions(jsonData.evaluation.dimensions);

        // Use scores directly from JSON
        const initialByTab: Record<ContentTab, { myBrand: Record<string, number>; competitorByIndex: Record<number, Record<string, number>> }> = {
          tagline: {
            myBrand: { ...jsonData.evaluation.scores.myBrand },
            competitorByIndex: {},
          },
          description: {
            myBrand: { ...jsonData.evaluation.scores.myBrand },
            competitorByIndex: {},
          },
          'value-prop': {
            myBrand: { ...jsonData.evaluation.scores.myBrand },
            competitorByIndex: {},
          },
        };

        // Load competitor scores from JSON
        (Object.keys(initialByTab) as ContentTab[]).forEach((tab) => {
          jsonData.competitors.forEach((_, index) => {
            initialByTab[tab].competitorByIndex[index] = { ...jsonData.evaluation.scores.competitors[index] };
          });
        });

        setScoresByTab(initialByTab);
      } catch (error) {
        console.error('Error loading demo data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleDimensionsChange = (newDimensions: Dimension[]) => {
    setCurrentDimensions(newDimensions);

    // When dimensions change, preserve existing scores and add defaults for new dimensions
    setScoresByTab((prev) => {
      const next: typeof prev = { ...prev };

      (Object.keys(next) as ContentTab[]).forEach((tab) => {
        const oldMyBrand = prev[tab].myBrand;
        const newMyBrand: Record<string, number> = {};
        
        // Copy existing scores or set defaults for new dimensions
        newDimensions.forEach((dimension) => {
          if (typeof oldMyBrand[dimension.key] === 'number') {
            newMyBrand[dimension.key] = oldMyBrand[dimension.key];
          } else {
            // Default score for new dimensions
            newMyBrand[dimension.key] = 7.0;
          }
        });
        
        next[tab].myBrand = newMyBrand;

        // Do the same for competitors
        const oldCompetitorByIndex = prev[tab].competitorByIndex;
        const newCompetitorByIndex: Record<number, Record<string, number>> = {};
        
        Object.keys(oldCompetitorByIndex).forEach((indexStr) => {
          const index = parseInt(indexStr);
          const oldCompetitor = oldCompetitorByIndex[index];
          const newCompetitor: Record<string, number> = {};
          
          newDimensions.forEach((dimension) => {
            if (typeof oldCompetitor[dimension.key] === 'number') {
              newCompetitor[dimension.key] = oldCompetitor[dimension.key];
            } else {
              // Default competitor score for new dimensions
              newCompetitor[dimension.key] = 7.8;
            }
          });
          
          newCompetitorByIndex[index] = newCompetitor;
        });
        
        next[tab].competitorByIndex = newCompetitorByIndex;
      });

      return next;
    });
  };


  const handleImproveRequest = (dimension: string) => {
    if (!isContentTab(activeTab)) return;

    const dimensionKey = dimension.toLowerCase();
    const currentScore = scoresByTab[activeTab].myBrand[dimensionKey] || 7.5;
    
    // Generate 3 suggestions with different approaches
    const suggestions = [
      {
        id: '1',
        tagline: dimension === 'Clarity' ? 'Have a break, have a clear moment with KitKat' :
                 dimension === 'Simplicity' ? 'KitKat - Your Break, Made Simple' :
                 dimension === 'Memorability' ? 'Break Time, KitKat Time - Always Remembered' :
                 dimension === 'Actionability' ? 'Take a Break, Grab a KitKat Now' :
                 dimension === 'Trendiness' ? 'KitKat - The Trending Break Experience' :
                 dimension === 'Relatability' ? 'Everyone Needs a Break - KitKat Understands' :
                 dimension === 'Authenticity' ? 'Real Breaks, Real KitKat Moments' :
                 'Energize Your Break with KitKat',
        wordsAdded: dimension === 'Clarity' ? ['clear', 'moment'] :
                    dimension === 'Simplicity' ? ['Simple'] :
                    dimension === 'Memorability' ? ['Time', 'Remembered'] :
                    dimension === 'Actionability' ? ['Grab', 'Now'] :
                    dimension === 'Trendiness' ? ['Trending', 'Experience'] :
                    dimension === 'Relatability' ? ['Everyone', 'Understands'] :
                    dimension === 'Authenticity' ? ['Real', 'Moments'] :
                    ['Energize'],
        wordsRemoved: ['a'],
        estimatedScore: Math.min(9.5, currentScore + 1.8),
      },
      {
        id: '2',
        tagline: dimension === 'Clarity' ? 'KitKat: The perfect break, clearly defined' :
                 dimension === 'Simplicity' ? 'Break with KitKat' :
                 dimension === 'Memorability' ? 'KitKat Break - Never Forget It' :
                 dimension === 'Actionability' ? 'Choose Your Break, Choose KitKat' :
                 dimension === 'Trendiness' ? '#BreakWithKitKat - Join the Movement' :
                 dimension === 'Relatability' ? 'We All Need a Break - KitKat Gets It' :
                 dimension === 'Authenticity' ? 'Genuine Breaks, Genuine KitKat' :
                 'Power Up Your Break with KitKat',
        wordsAdded: dimension === 'Clarity' ? ['perfect', 'clearly', 'defined'] :
                    dimension === 'Simplicity' ? [] :
                    dimension === 'Memorability' ? ['Never', 'Forget'] :
                    dimension === 'Actionability' ? ['Choose'] :
                    dimension === 'Trendiness' ? ['#BreakWithKitKat', 'Movement'] :
                    dimension === 'Relatability' ? ['We All', 'Gets It'] :
                    dimension === 'Authenticity' ? ['Genuine'] :
                    ['Power Up'],
        wordsRemoved: ['Have', 'have', 'a'],
        estimatedScore: Math.min(9.5, currentScore + 3.0),
      },
      {
        id: '3',
        tagline: dimension === 'Clarity' ? 'KitKat - A Break That Speaks for Itself' :
                 dimension === 'Simplicity' ? 'Just Break. Just KitKat.' :
                 dimension === 'Memorability' ? 'Once You Break, You\'ll Always Remember' :
                 dimension === 'Actionability' ? 'Time to Break? Time for KitKat!' :
                 dimension === 'Trendiness' ? 'KitKat - Today\'s Break, Tomorrow\'s Classic' :
                 dimension === 'Relatability' ? 'Your Break, Your KitKat, Your Way' :
                 dimension === 'Authenticity' ? 'KitKat - True Break Since 1935' :
                 'Boost Every Break with KitKat Energy',
        wordsAdded: dimension === 'Clarity' ? ['Speaks', 'Itself'] :
                    dimension === 'Simplicity' ? ['Just'] :
                    dimension === 'Memorability' ? ['Once', 'Always', 'Remember'] :
                    dimension === 'Actionability' ? ['Time to', 'Time for'] :
                    dimension === 'Trendiness' ? ['Today\'s', 'Tomorrow\'s', 'Classic'] :
                    dimension === 'Relatability' ? ['Your Way'] :
                    dimension === 'Authenticity' ? ['True', 'Since 1935'] :
                    ['Boost', 'Energy'],
        wordsRemoved: ['Have', 'have'],
        estimatedScore: Math.min(9.5, currentScore + 2.8),
      },
    ];
    
    setPendingDimension(dimension);
    setWordSuggestions(suggestions);
    setShowWordSuggestions(true);
  };
  
  const handleSuggestionSelect = (suggestion: { id: string; tagline: string; wordsAdded: string[]; wordsRemoved: string[]; estimatedScore: number }) => {
    if (!pendingDimension) return;
    if (!isContentTab(activeTab)) return;
    
    const dimensionKey = pendingDimension.toLowerCase();
    const currentScore = scoresByTab[activeTab].myBrand[dimensionKey] || 7.5;
    
    // Update scores with trade-offs
    const newScores = { ...scoresByTab[activeTab].myBrand };
    newScores[dimensionKey] = suggestion.estimatedScore;
    
    // Demonstrate trade-offs: reduce 1 other dimension score slightly
    const otherDimensions = currentDimensions
      .map(d => d.key)
      .filter(key => key !== dimensionKey);
    
    // Select 1 dimension to decrease slightly
    const numToDecrease = 1;
    const dimensionsToDecrease = otherDimensions
      .sort(() => Math.random() - 0.5)
      .slice(0, numToDecrease);
    
    const decreasedDimensions: string[] = [];
    dimensionsToDecrease.forEach(dim => {
      const decrease = Math.round((Math.random() * 0.3 + 0.2) * 10) / 10; // Decrease by 0.2-0.5 (reduced penalty)
      const oldScore = newScores[dim];
      newScores[dim] = Math.max(5.0, Math.round((newScores[dim] - decrease) * 10) / 10);
      if (oldScore !== newScores[dim]) {
        decreasedDimensions.push(dim.charAt(0).toUpperCase() + dim.slice(1));
      }
    });
    
    setScoresByTab((prev) => ({
      ...prev,
      [activeTab]: {
        ...prev[activeTab],
        myBrand: newScores,
      },
    }));
    
    // Update tagline
    setMyBrandTagline(suggestion.tagline);
    
    if (activeTab === 'description') {
      setMyBrandDescription('Crispy wafer with rich chocolate coating. Designed with ' + pendingDimension.toLowerCase() + ' in mind for your perfect break.');
    } else if (activeTab === 'value-prop') {
      setMyBrandValueProp('Quality break experience emphasizing ' + pendingDimension.toLowerCase() + ' for all consumers');
    }
    
    // Add feedback items for both improvement and trade-offs
    const improvementFeedback = {
      id: Date.now().toString(),
      action: `Improved ${pendingDimension} score from ${currentScore.toFixed(1)} to ${suggestion.estimatedScore.toFixed(1)}`,
      dimension: pendingDimension,
      timestamp: new Date(),
    };
    
    const feedbackItemsToAdd: Array<{ id: string; action: string; dimension?: string; timestamp: Date }> = [
      improvementFeedback,
    ];
    
    if (decreasedDimensions.length > 0) {
      const tradeoffFeedback = {
        id: (Date.now() + 1).toString(),
        action: `Trade-off: ${decreasedDimensions.join(', ')} slightly decreased`,
        timestamp: new Date(),
      };
      feedbackItemsToAdd.push(tradeoffFeedback);
    }
    
    setFeedbackItems((prev) => [...feedbackItemsToAdd, ...prev].slice(0, 5));
    
    // Close modal
    setShowWordSuggestions(false);
    setPendingDimension(null);
    setWordSuggestions([]);
  };
  
  const competitorBrands: CompetitorBrand[] = data?.competitors || [];

  if (isLoading || !data) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600 mx-auto" />
          <p className="mt-4 text-slate-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <WelcomeTourModal isOpen={showWelcome} onClose={() => setShowWelcome(false)} />
      <TopBar activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="container mx-auto max-w-7xl px-4 py-6">
        {/* Agentic Administration */}
        {activeTab === 'agentic-admin' && (
          <AgenticAdministration
            brandContext={{
              company: data.myBrand.company,
              brand: data.myBrand.brand,
              product: data.myBrand.product,
            }}
          />
        )}

        {/* Tagline View */}
        {activeTab === 'tagline' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5 animate-fade-in-up">
            {/* Left Column: Chat + Dimension Agent */}
            <div className="space-y-6 lg:col-span-2">
              <div className="animate-fade-in-left delay-75">
                <ChatPanel onImproveRequest={handleImproveRequest} />
              </div>
              <div className="animate-fade-in-left delay-150">
                <DimensionAgent
                  dimensions={currentDimensions}
                  onDimensionsChange={handleDimensionsChange}
                  myBrandScores={scoresByTab.tagline.myBrand}
                  competitorScores={scoresByTab.tagline.competitorByIndex[selectedCompetitorIndex] || {}}
                />
              </div>
              <div className="animate-fade-in-left delay-200">
                <AgenticFeedback feedbackItems={feedbackItems} />
              </div>
            </div>

            {/* Right Column: Brands + Metrics */}
            <div className="space-y-6 lg:col-span-3">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="animate-fade-in-right delay-100">
                  <BrandPanel
                    company={data.myBrand.company}
                    brand={data.myBrand.brand}
                    product={data.myBrand.product}
                    tagline={myBrandTagline}
                    isEditable={true}
                    onTaglineChange={setMyBrandTagline}
                    isAgentGenerated={false}
                    label="Tagline"
                  />
                </div>
                <div className="animate-fade-in-right delay-150">
                  <CompetitorCarousel
                    competitors={competitorBrands}
                    activeTab="tagline"
                    label="Tagline"
                    onBrandChange={setSelectedCompetitorIndex} />
                </div>
              </div>
              <div className="animate-fade-in-up delay-200">
                <ScorePanel
                  dimensions={currentDimensions}
                  myBrandScores={scoresByTab.tagline.myBrand}
                  competitorScores={scoresByTab.tagline.competitorByIndex[selectedCompetitorIndex] || {}}
                  myBrandName={data.myBrand.brand}
                  competitorName={competitorBrands[selectedCompetitorIndex].brand}
                />
              </div>
            </div>
          </div>
        )}

        {/* Description View */}
        {activeTab === 'description' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5 animate-fade-in-up">
            {/* Left Column: Chat + Dimension Agent */}
            <div className="space-y-6 lg:col-span-2">
              <div className="animate-fade-in-left delay-75">
                <ChatPanel onImproveRequest={handleImproveRequest} />
              </div>
              <div className="animate-fade-in-left delay-150">
                <DimensionAgent
                  dimensions={currentDimensions}
                  onDimensionsChange={handleDimensionsChange}
                  myBrandScores={scoresByTab.description.myBrand}
                  competitorScores={scoresByTab.description.competitorByIndex[selectedCompetitorIndex] || {}}
                />
              </div>
              <div className="animate-fade-in-left delay-200">
                <AgenticFeedback feedbackItems={feedbackItems} />
              </div>
            </div>

            {/* Right Column: Brand Panels */}
            <div className="space-y-6 lg:col-span-3">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-blue-50 to-white p-6 shadow-sm animate-fade-in-right delay-100">
                  <div className="mb-4 flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-600">{data.myBrand.company}</p>
                      <h3 className="mt-1 text-2xl font-bold text-slate-900">{data.myBrand.brand}</h3>
                    </div>
                    <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700">
                      My Brand
                    </span>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Product Description</label>
                      <textarea
                        value={myBrandDescription}
                        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        rows={5}
                      />
                    </div>
                  </div>
                </div>

                <div className="animate-fade-in-right delay-150">
                  <CompetitorCarousel
                    competitors={competitorBrands}
                    activeTab="description"
                    label="Description"
                    onBrandChange={setSelectedCompetitorIndex}
                  />
                </div>
              </div>

              {/* Score Panel for Description */}
              <div className="animate-fade-in-up delay-200">
                <ScorePanel
                  dimensions={currentDimensions}
                  myBrandScores={scoresByTab.description.myBrand}
                  competitorScores={scoresByTab.description.competitorByIndex[selectedCompetitorIndex] || {}}
                  myBrandName={data.myBrand.brand}
                  competitorName={competitorBrands[selectedCompetitorIndex].brand}
                />
              </div>
            </div>
          </div>
        )}

        {/* Value Proposition View - Comparison Layout */}
        {activeTab === 'value-prop' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5 animate-fade-in-up">
            {/* Left Column: Chat + Dimension Agent */}
            <div className="space-y-6 lg:col-span-2">
              <div className="animate-fade-in-left delay-75">
                <ChatPanel onImproveRequest={handleImproveRequest} />
              </div>
              <div className="animate-fade-in-left delay-150">
                <DimensionAgent
                  dimensions={currentDimensions}
                  onDimensionsChange={handleDimensionsChange}                  myBrandScores={scoresByTab['value-prop'].myBrand}
                  competitorScores={scoresByTab['value-prop'].competitorByIndex[selectedCompetitorIndex] || {}}                />
              </div>
              <div className="animate-fade-in-left delay-200">
                <AgenticFeedback feedbackItems={feedbackItems} />
              </div>
            </div>

            {/* Right Column: Brand Panels + Metrics */}
            <div className="space-y-6 lg:col-span-3">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="rounded-2xl border-2 border-blue-200 bg-gradient-to-br from-blue-100 via-blue-50 to-white p-6 shadow-md animate-fade-in-right delay-100">
                  <div className="mb-4">
                    <span className="inline-block rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white mb-2">
                      {data.myBrand.brand}
                    </span>
                    <h3 className="text-2xl font-bold text-slate-900">Value Proposition</h3>
                  </div>
                  <div className="space-y-4">
                    <textarea
                      value={myBrandValueProp}
                      onChange={(e) => setMyBrandValueProp(e.target.value)}
                      className="w-full rounded-lg border border-blue-300 bg-white px-4 py-3 text-sm font-medium text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      rows={4}
                    />
                    <div className="rounded-lg bg-blue-50 p-3 border border-blue-200">
                      <p className="text-xs text-blue-700 font-semibold">Marketing Focus</p>
                      <p className="text-xs text-blue-600 mt-1">Core benefit and unique positioning</p>
                    </div>
                  </div>
                </div>

                <div className="animate-fade-in-right delay-150">
                  <CompetitorCarousel
                    competitors={competitorBrands}
                    activeTab="value-prop"
                    label="Value Proposition"
                    onBrandChange={setSelectedCompetitorIndex}
                  />
                </div>
              </div>

              {/* Score Panel for Value Proposition */}
              <div className="animate-fade-in-up delay-200">
                <ScorePanel
                  dimensions={currentDimensions}
                  myBrandScores={scoresByTab['value-prop'].myBrand}
                  competitorScores={scoresByTab['value-prop'].competitorByIndex[selectedCompetitorIndex] || {}}
                  myBrandName={data.myBrand.brand}
                  competitorName={competitorBrands[selectedCompetitorIndex].brand}
                />
              </div>
            </div>
          </div>
        )}
      </main>
      
      {/* Word Suggestion Modal */}
      {showWordSuggestions && pendingDimension && (
        <WordSuggestionModal
          dimension={pendingDimension}
          currentTagline={myBrandTagline}
          suggestions={wordSuggestions}
          onSelect={handleSuggestionSelect}
          onCancel={() => {
            setShowWordSuggestions(false);
            setPendingDimension(null);
            setWordSuggestions([]);
          }}
        />
      )}
    </div>
  );
}



