'use client';

import { useState, useEffect } from 'react';
import TopBar from '@/components/TopBar';
import ChatPanel from '@/components/ChatPanel';
import BrandPanel from '@/components/BrandPanel';
import ScorePanel from '@/components/ScorePanel';
import DimensionAgent from '@/components/DimensionAgent';
import CompetitorCarousel from '@/components/CompetitorCarousel';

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
  competitor: {
    company: string;
    brand: string;
    product: string;
    taglineFromAgent: string;
  };
  evaluation: {
    dimensions: Dimension[];
    scores: {
      myBrand: Record<string, number>;
      competitor: Record<string, number>;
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

export default function Home() {
  const [data, setData] = useState<DemoData | null>(null);
  const [myBrandTagline, setMyBrandTagline] = useState('');
  const [myBrandDescription, setMyBrandDescription] = useState('');
  const [myBrandValueProp, setMyBrandValueProp] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [currentDimensions, setCurrentDimensions] = useState<Dimension[]>([]);
  const [scores, setScores] = useState<{
    myBrand: Record<string, number>;
    competitor: Record<string, number>;
  }>({ myBrand: {}, competitor: {} });
  const [activeTab, setActiveTab] = useState<'tagline' | 'description' | 'value-prop'>('tagline');
  const [selectedCompetitorIndex, setSelectedCompetitorIndex] = useState(0);
  const [competitorScores, setCompetitorScores] = useState<Record<number, Record<string, number>>>({});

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
        setScores(jsonData.evaluation.scores);
        
        // Initialize competitor scores
        const initialCompetitorScores: Record<number, Record<string, number>> = {};
        competitorBrands.forEach((_, index) => {
          initialCompetitorScores[index] = {};
          jsonData.evaluation.dimensions.forEach((dimension) => {
            initialCompetitorScores[index][dimension.key] = Math.round((Math.random() * 2 + 7.5) * 10) / 10;
          });
        });
        setCompetitorScores(initialCompetitorScores);
      } catch (error) {
        console.error('Error loading demo data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const generateRandomScores = (dimensions: Dimension[]) => {
    const myBrandScores: Record<string, number> = {};
    const competitorScores: Record<string, number> = {};

    dimensions.forEach((dimension) => {
      // Generate scores between 7.5 and 9.5 for variety
      myBrandScores[dimension.key] = Math.round((Math.random() * 2 + 7.5) * 10) / 10;
      competitorScores[dimension.key] = Math.round((Math.random() * 2 + 7.5) * 10) / 10;
    });

    return { myBrand: myBrandScores, competitor: competitorScores };
  };

  const generateCompetitorScores = (competitorIndex: number, dimensions: Dimension[]) => {
    if (!competitorScores[competitorIndex]) {
      const newScores: Record<string, number> = {};
      dimensions.forEach((dimension) => {
        // Generate consistent scores for each competitor
        newScores[dimension.key] = Math.round((Math.random() * 2 + 7.5) * 10) / 10;
      });
      setCompetitorScores((prev) => ({
        ...prev,
        [competitorIndex]: newScores,
      }));
      return newScores;
    }
    return competitorScores[competitorIndex];
  };

  const handleDimensionsChange = (newDimensions: Dimension[]) => {
    setCurrentDimensions(newDimensions);
    const newScores = generateRandomScores(newDimensions);
    setScores(newScores);
    
    // Update competitor scores for current dimensions too
    const updatedCompetitorScores: Record<number, Record<string, number>> = {};
    Object.keys(competitorScores).forEach((key) => {
      const index = parseInt(key);
      updatedCompetitorScores[index] = {};
      newDimensions.forEach((dimension) => {
        updatedCompetitorScores[index][dimension.key] = Math.round((Math.random() * 2 + 7.5) * 10) / 10;
      });
    });
    setCompetitorScores(updatedCompetitorScores);
  };

  // Update scores when competitor selection changes
  useEffect(() => {
    if (Object.keys(competitorScores).length > 0 && selectedCompetitorIndex in competitorScores) {
      // Scores already exist for this competitor
    }
  }, [selectedCompetitorIndex, competitorScores]);

  const competitorBrands: CompetitorBrand[] = [
    {
      company: 'Mars, Inc.',
      brand: 'Snickers',
      product: 'Snickers',
      taglineFromAgent: "You're not you when you're hungry",
      description: 'You satisfy any craving in an instant with our bold chocolate flavors.',
      valueProp: 'Hunger satisfaction through premium ingredients',
    },
    {
      company: 'MondelÄ“z International',
      brand: 'Cadbury',
      product: 'Cadbury Dairy Milk',
      taglineFromAgent: 'A glass and a half of milk in every bar',
      description: 'Smooth, creamy chocolate made with milk for a timeless taste.',
      valueProp: 'Premium dairy chocolate experience for chocolate lovers',
    },
    {
      company: 'Ferreiro',
      brand: 'Ferrero Rocher',
      product: 'Ferrero Rocher',
      taglineFromAgent: 'Golden moments of pleasure',
      description: 'Crispy wafer, hazelnut filling, and milk chocolate coating perfection.',
      valueProp: 'Luxury chocolate experience at affordable prices',
    },
  ];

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
      <TopBar activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="container mx-auto max-w-7xl px-4 py-6">
        {/* Tagline View */}
        {activeTab === 'tagline' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            {/* Left Column: Chat + Dimension Agent */}
            <div className="space-y-6 lg:col-span-2">
              <ChatPanel />
              <DimensionAgent
                dimensions={currentDimensions}
                onDimensionsChange={handleDimensionsChange}
              />
            </div>

            {/* Right Column: Brands + Metrics */}
            <div className="space-y-6 lg:col-span-3">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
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
                <CompetitorCarousel
                  competitors={competitorBrands}
                  activeTab="tagline"
                  label="Tagline"
                onBrandChange={setSelectedCompetitorIndex} />
              </div>
              <ScorePanel
                dimensions={currentDimensions}
                myBrandScores={scores.myBrand}
                competitorScores={competitorScores[selectedCompetitorIndex] || {}}
                myBrandName={data.myBrand.brand}
                competitorName={competitorBrands[selectedCompetitorIndex].brand}
              />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            {/* Left Column: Chat + Dimension Agent */}
            <div className="space-y-6 lg:col-span-2">
              <ChatPanel />
              <DimensionAgent
                dimensions={currentDimensions}
                onDimensionsChange={handleDimensionsChange}
              />
            </div>

            {/* Right Column: Brand Panels */}
            <div className="space-y-6 lg:col-span-3">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-blue-50 to-white p-6 shadow-sm">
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
                        onChange={(e) => setMyBrandDescription(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        rows={5}
                      />
                    </div>
                  </div>
                </div>

                <CompetitorCarousel
                  competitors={competitorBrands}
                  activeTab="description"
                  label="Description"
                  onBrandChange={setSelectedCompetitorIndex}
                />
              </div>

              {/* Score Panel for Description */}
              <ScorePanel
                dimensions={currentDimensions}
                myBrandScores={scores.myBrand}
                competitorScores={competitorScores[selectedCompetitorIndex] || {}}
                myBrandName={data.myBrand.brand}
                competitorName={competitorBrands[selectedCompetitorIndex].brand}
              />
            </div>
          </div>
        )}

        {/* Value Proposition View - Comparison Layout */}
        {activeTab === 'value-prop' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            {/* Left Column: Chat + Dimension Agent */}
            <div className="space-y-6 lg:col-span-2">
              <ChatPanel />
              <DimensionAgent
                dimensions={currentDimensions}
                onDimensionsChange={handleDimensionsChange}
              />
            </div>

            {/* Right Column: Brand Panels + Metrics */}
            <div className="space-y-6 lg:col-span-3">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="rounded-2xl border-2 border-blue-200 bg-gradient-to-br from-blue-100 via-blue-50 to-white p-6 shadow-md">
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
                      <p className="text-xs text-blue-700 font-semibold">ðŸ’¡ Marketing Focus</p>
                      <p className="text-xs text-blue-600 mt-1">Core benefit and unique positioning</p>
                    </div>
                  </div>
                </div>

                <CompetitorCarousel
                  competitors={competitorBrands}
                  activeTab="value-prop"
                  label="Value Proposition"
                  onBrandChange={setSelectedCompetitorIndex}
                />
              </div>

              {/* Score Panel for Value Proposition */}
              <ScorePanel
                dimensions={currentDimensions}
                myBrandScores={scores.myBrand}
                competitorScores={competitorScores[selectedCompetitorIndex] || {}}
                myBrandName={data.myBrand.brand}
                competitorName={competitorBrands[selectedCompetitorIndex].brand}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

