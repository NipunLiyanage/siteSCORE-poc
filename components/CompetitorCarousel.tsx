'use client';

import { useState, useRef, useEffect } from 'react';

interface CompetitorBrand {
  company: string;
  brand: string;
  product: string;
  taglineFromAgent: string;
  description?: string;
  valueProp?: string;
}

interface CompetitorCarouselProps {
  competitors: CompetitorBrand[];
  activeTab: 'tagline' | 'description' | 'value-prop';
  label: string;
  onBrandChange?: (index: number) => void;
}

export default function CompetitorCarousel({
  competitors,
  activeTab,
  label,
  onBrandChange,
}: CompetitorCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStartY = useRef<number>(0);

  const getContent = (competitor: CompetitorBrand) => {
    if (activeTab === 'tagline') return competitor.taglineFromAgent;
    if (activeTab === 'description') return competitor.description || '';
    return competitor.valueProp || '';
  };

  const handleScroll = (e: React.WheelEvent) => {
    // Always prevent default to stop page scroll
    e.preventDefault();
    e.stopPropagation();
    
    if (isAnimating) {
      return;
    }

    const isScrollingDown = e.deltaY > 0;
    const isScrollingUp = e.deltaY < 0;
    const isAtLastCard = currentIndex === competitors.length - 1;
    const isAtFirstCard = currentIndex === 0;

    // Don't change card at boundaries
    if ((isScrollingDown && isAtLastCard) || (isScrollingUp && isAtFirstCard)) {
      return;
    }

    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }

    const delta = isScrollingDown ? 1 : -1;
    const newIndex = Math.max(0, Math.min(competitors.length - 1, currentIndex + delta));

    setIsAnimating(true);
    setCurrentIndex(newIndex);
    onBrandChange?.(newIndex);

    scrollTimeoutRef.current = setTimeout(() => {
      setIsAnimating(false);
    }, 400);
  };

  useEffect(() => {
    onBrandChange?.(currentIndex);
  }, [currentIndex, onBrandChange]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isAnimating) {
      e.preventDefault();
      return;
    }

    const touchEndY = e.touches[0].clientY;
    const deltaY = touchStartY.current - touchEndY;

    // Threshold for swipe detection
    if (Math.abs(deltaY) < 50) return;

    const isSwipingUp = deltaY > 0; // Swiping up = next card
    const isSwipingDown = deltaY < 0; // Swiping down = previous card
    const isAtLastCard = currentIndex === competitors.length - 1;
    const isAtFirstCard = currentIndex === 0;

    // Allow page scroll at boundaries
    if ((isSwipingUp && isAtLastCard) || (isSwipingDown && isAtFirstCard)) {
      return;
    }

    e.preventDefault();
    e.stopPropagation();

    const delta = isSwipingUp ? 1 : -1;
    const newIndex = Math.max(0, Math.min(competitors.length - 1, currentIndex + delta));

    if (newIndex !== currentIndex) {
      setIsAnimating(true);
      setCurrentIndex(newIndex);
      onBrandChange?.(newIndex);
      touchStartY.current = touchEndY;

      setTimeout(() => {
        setIsAnimating(false);
      }, 400);
    }
  };

  useEffect(() => {
    onBrandChange?.(currentIndex);
  }, [currentIndex, onBrandChange]);

  // Calculate card order for stacking effect
  const getCardOrder = (index: number) => {
    const diff = (index - currentIndex + competitors.length) % competitors.length;
    return diff;
  };

  return (
    <div
      ref={carouselRef}
      className="relative overflow-visible cursor-grab active:cursor-grabbing touch-none select-none"
      style={{ 
        perspective: '1000px',
        overscrollBehavior: 'contain'
      }}
    >
      {/* Card Stack */}
      <div className="relative h-[400px] pointer-events-auto" onWheel={handleScroll}>
        {competitors.map((competitor, index) => {
          const order = getCardOrder(index);
          const isActive = order === 0;
          const isBehind = order > 0;
          
          // Calculate transform values for stacking effect
          const scale = isActive ? 1 : 0.95 - (order * 0.03);
          // Shift background cards upward so the stack doesn't extend below the container,
          // keeping bottoms aligned with adjacent cards.
          const translateY = isActive ? 0 : -order * 15;
          const translateZ = isActive ? 0 : -order * 50;
          const opacity = order === 0 ? 1 : order === 1 ? 0.7 : 0.4;
          const zIndex = competitors.length - order;

          return (
            <div
              key={index}
              className="absolute inset-0 transition-all duration-400 ease-out"
              style={{
                transform: `translateY(${translateY}px) translateZ(${translateZ}px) scale(${scale})`,
                opacity: opacity,
                zIndex: zIndex,
                pointerEvents: isActive ? 'auto' : 'none',
              }}
            >
              <div className="h-full rounded-2xl border-2 border-slate-200 bg-white shadow-lg">
                {/* Card Content */}
                <div className="relative h-full bg-gradient-to-br from-purple-50 to-white p-6 rounded-2xl overflow-hidden flex flex-col">
                  {/* Header with Agent Retrieved Badge */}
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-purple-600 px-3 py-1 text-xs font-semibold text-white">
                        Agent Retrieved Top {competitors.length}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        {currentIndex + 1} of {competitors.length}
                      </span>
                    </div>
                  </div>
                  
                  {/* Brand Info */}
                  <div className="mb-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-medium text-slate-600">{competitor.company}</p>
                        <h3 className="mt-1 text-3xl font-bold text-slate-900">{competitor.brand}</h3>
                        <p className="text-sm text-slate-500 mt-1">Product: {competitor.product}</p>
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="mb-6 space-y-2 flex-1">
                    <label className="block text-sm font-medium text-slate-700">{label}</label>
                    <div className="rounded-lg bg-white border border-slate-200 px-4 py-3 min-h-24 text-sm text-slate-900">
                      {getContent(competitor)}
                    </div>
                  </div>

                  {/* Navigation Dots */}
                  <div className="flex justify-center gap-2 mb-4">
                    {competitors.map((_, dotIndex) => (
                      <button
                        key={dotIndex}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!isAnimating) {
                            setIsAnimating(true);
                            setCurrentIndex(dotIndex);
                            onBrandChange?.(dotIndex);
                            setTimeout(() => setIsAnimating(false), 400);
                          }
                        }}
                        className={`h-2 rounded-full transition-all ${
                          dotIndex === currentIndex
                            ? 'bg-purple-600 w-6'
                            : 'bg-slate-300 w-2 hover:bg-slate-400'
                        }`}
                        aria-label={`Go to brand ${dotIndex + 1}`}
                      />
                    ))}
                  </div>

                  {/* Scroll Hint */}
                  <div className="text-center">
                    <p className="text-xs text-slate-500">
                      {isBehind ? '' : 'Scroll to browse brands'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
