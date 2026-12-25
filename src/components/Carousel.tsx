import { useCallback, useState, type KeyboardEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CarouselProps {
  images: readonly string[];
  projectTitle: string;
}

export function Carousel({ images, projectTitle }: CarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const total = images.length;

  const goPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % total);
  }, [total]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goPrev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goNext();
    }
  };

  return (
    <div
      className="group relative focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-4 focus-visible:ring-offset-[#fafafa]"
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label={`${projectTitle} screenshots`}
      onKeyDown={handleKeyDown}
    >
      {/* Frame with overflow hidden and extra inner parallax height so edges never show */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-100">
        <div
          data-parallax-img
          className="absolute inset-x-0 -top-[8%] h-[116%] w-full will-change-transform"
        >
          <img
            src={images[currentIndex]}
            alt={`${projectTitle} — screenshot ${currentIndex + 1} of ${total}`}
            loading="lazy"
            className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </div>

        {/* Subtle bottom scrim solely for control contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-zinc-900/45 to-transparent"
        />

        {/* Prev / Next arrows */}
        {total > 1 ? (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label={`Previous screenshot of ${projectTitle}`}
              className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-zinc-900 backdrop-blur-sm transition-colors duration-200 hover:bg-indigo-600 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label={`Next screenshot of ${projectTitle}`}
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-zinc-900 backdrop-blur-sm transition-colors duration-200 hover:bg-indigo-600 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 cursor-pointer"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        ) : null}

        {/* Counter and dot indicators */}
        <div className="absolute inset-x-4 bottom-3 flex items-center justify-between gap-4">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label={`Select ${projectTitle} screenshot`}
          >
            {images.map((_, idx) => {
              const isActive = idx === currentIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`View screenshot ${idx + 1} of ${total}`}
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer ${
                    isActive ? 'w-5 bg-white' : 'w-1.5 bg-white/55 hover:bg-white/85'
                  }`}
                />
              );
            })}
          </div>
          <span
            aria-live="polite"
            className="shrink-0 font-mono text-xs font-medium tracking-wider text-white drop-shadow-sm"
          >
            {currentIndex + 1}/{total}
          </span>
        </div>
      </div>
    </div>
  );
}
