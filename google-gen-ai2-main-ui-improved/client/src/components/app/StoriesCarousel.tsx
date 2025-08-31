import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Quote, PlayCircle } from 'lucide-react';
import StoryCard from './StoryCard';

interface Story {
  id: string;
  title: string;
  quote: string;
  artisan: string;
  craft: string;
  region: string;
  posterUrl: string;
  durationSec?: number;
}

interface StoriesCarouselProps {
  stories: Story[];
  onPlay: (id: string) => void;
  layout?: 'grid' | 'split';
}

export default function StoriesCarousel({ stories, onPlay, layout = 'grid' }: StoriesCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const handlePrevious = () => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => Math.min(stories.length - 1, prev + 1));
  };

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') handlePrevious();
    if (e.key === 'ArrowRight') handleNext();
  };

  // Split layout: single story with left video and right content, plus header with navigation and index
  if (layout === 'split') {
    const story = stories[currentIndex];
    const total = stories.length;
    const indexLabel = `${String(currentIndex + 1).padStart(2, '0')}/${String(total).padStart(2, '0')}`;

    return (
      <section
        className="relative"
        onKeyDown={handleKeyDown}
        aria-roledescription="carousel"
        aria-label="Artisan stories"
        tabIndex={0}
      >
        {/* Header with title and controls */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-3xl font-playfair font-bold text-neutral-800">
            Hear more from our <span className="gradient-text">Karigars</span>
          </h2>
          <div className="flex items-center gap-4">
            <span className="text-sm tabular-nums text-neutral-600">{indexLabel}</span>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={handlePrevious}
                disabled={currentIndex === 0}
                aria-label="Previous story"
              >
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleNext}
                disabled={currentIndex >= stories.length - 1}
                aria-label="Next story"
              >
                <ChevronRight className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px w-full bg-neutral-200/60 mb-6" aria-hidden="true" />

        {/* Content two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          {/* Left: Video poster with play overlay */}
          <div className="relative w-full max-w-[720px] mx-auto aspect-video rounded-lg overflow-hidden">
            <img
              src={story.posterUrl}
              alt={`${story.artisan}'s story thumbnail`}
              className="w-full h-full object-cover"
              loading="lazy"
            />
            <Button
              variant="ghost"
              size="icon"
              className="absolute inset-0 w-full h-full bg-black/30 hover:bg-black/40 transition-colors flex items-center justify-center"
              onClick={() => onPlay(story.id)}
              aria-label={`Play story: ${story.artisan}, ${story.craft}`}
            >
              <PlayCircle className="w-16 h-16 text-white/95" />
            </Button>
          </div>

          {/* Right: Description */}
          <div className="flex flex-col gap-4 px-1">
            <Quote className="h-8 w-8 text-primary-600" aria-hidden="true" />
            <p className="text-xl md:text-2xl leading-relaxed text-neutral-800">
              “{story.quote}”
            </p>
            <div className="pt-2">
              <div className="text-lg font-semibold text-neutral-900">{story.artisan}</div>
              <div className="text-sm text-neutral-600">{story.craft} • {story.region}</div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Default grid layout (original)
  return (
    <div className="relative" onKeyDown={handleKeyDown}>
      {/* Desktop Navigation Arrows */}
      <div className="hidden lg:flex justify-between absolute -left-12 -right-12 top-1/2 -translate-y-1/2 pointer-events-none">
        <Button
          variant="ghost"
          size="icon"
          className="pointer-events-auto"
          onClick={handlePrevious}
          disabled={currentIndex === 0}
          aria-label="Previous story"
        >
          <ChevronLeft className="h-8 w-8" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="pointer-events-auto"
          onClick={handleNext}
          disabled={currentIndex >= stories.length - 3}
          aria-label="Next story"
        >
          <ChevronRight className="h-8 w-8" />
        </Button>
      </div>

      {/* Stories Grid/Carousel */}
      <div
        ref={containerRef}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-x-auto snap-x snap-mandatory md:snap-none"
        style={{
          transform: `translateX(-${currentIndex * 100}%)`,
          transition: 'transform 0.5s ease-in-out'
        }}
      >
        {stories.map((story) => (
          <div
            key={story.id}
            className="snap-center"
            role="group"
            aria-roledescription="slide"
          >
            <StoryCard story={story} onPlay={onPlay} />
          </div>
        ))}
      </div>

      {/* Mobile Scroll Indicator Dots */}
      <div className="flex justify-center gap-2 mt-4 lg:hidden">
        {stories.map((_, index) => (
          <button
            key={index}
            className={`w-2 h-2 rounded-full transition-colors ${index === currentIndex ? 'bg-neutral-800' : 'bg-neutral-300'}`}
            onClick={() => setCurrentIndex(index)}
            aria-label={`Go to story ${index + 1}`}
            aria-current={index === currentIndex ? 'true' : 'false'}
          />
        ))}
      </div>
    </div>
  );
}