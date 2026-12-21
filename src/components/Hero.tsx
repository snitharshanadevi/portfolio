import { useRef } from 'react';
import { ArrowDownRight, Download, Mail, MapPin } from 'lucide-react';
import { PROFILE, type PortfolioMode } from '../data/portfolio';
import { gsap, useGSAP } from '../lib/gsap';

interface HeroProps {
  mode: PortfolioMode;
  onExploreClick: () => void;
  onDownloadResume: () => void;
}

export function Hero({ mode, onExploreClick, onDownloadResume }: HeroProps) {
  const containerRef = useRef<HTMLElement>(null);
  const magneticBtnRef = useRef<HTMLButtonElement>(null);

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.hero-stagger', {
          y: 18,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      });
    },
    { scope: containerRef }
  );

  const handleMagneticMove = contextSafe((e: React.MouseEvent<HTMLButtonElement>) => {
    const btn = magneticBtnRef.current;
    if (!btn) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = btn.getBoundingClientRect();
    const relX = e.clientX - rect.left - rect.width / 2;
    const relY = e.clientY - rect.top - rect.height / 2;

    gsap.to(btn, {
      x: relX * 0.25,
      y: relY * 0.25,
      duration: 0.3,
      ease: 'power2.out',
    });
  });

  const handleMagneticLeave = contextSafe(() => {
    const btn = magneticBtnRef.current;
    if (!btn) return;
    gsap.to(btn, {
      x: 0,
      y: 0,
      duration: 0.45,
      ease: 'elastic.out(1, 0.4)',
    });
  });

  const modeLead =
    mode === 'engineer'
      ? PROFILE.engineerFocus
      : mode === 'uiux'
        ? PROFILE.uiuxFocus
        : PROFILE.summary;

  return (
    <section
      id="top"
      ref={containerRef}
      className="relative mx-auto max-w-6xl overflow-hidden px-4 pt-12 pb-16 sm:px-6 sm:pt-20 sm:pb-24"
    >
      {/* Subtle colorful ambient wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 -z-10 h-80 w-80 rounded-full bg-gradient-to-br from-indigo-200/50 via-rose-100/40 to-teal-100/40 blur-3xl"
      />

      <div className="hero-stagger mb-6 flex flex-wrap items-center gap-3 text-xs font-medium text-[#525866]">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-emerald-800">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Software Engineer @ NavaNala Technologies
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200/70 bg-indigo-50/70 px-3 py-1 text-indigo-700">
          <MapPin className="h-3.5 w-3.5 text-[#4F46E5]" />
          Erode, India
        </span>
      </div>

      <h1 className="hero-stagger font-display max-w-4xl text-4xl font-bold tracking-tight text-[#111315] sm:text-6xl lg:text-[4.25rem] lg:leading-[1.06]">
        {PROFILE.name}
      </h1>

      <p className="hero-stagger font-display mt-3 bg-gradient-to-r from-[#4F46E5] via-[#E11D48] to-[#0D9488] bg-clip-text text-lg font-bold text-transparent sm:text-2xl">
        {PROFILE.title}
      </p>

      <p className="hero-stagger mt-6 max-w-2xl text-base leading-relaxed text-[#525866] sm:text-lg">
        {modeLead}
      </p>

      <div className="hero-stagger mt-9 flex flex-wrap items-center gap-4">
        <button
          ref={magneticBtnRef}
          type="button"
          onClick={onExploreClick}
          onMouseMove={handleMagneticMove}
          onMouseLeave={handleMagneticLeave}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#4F46E5] px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition-colors hover:bg-[#E11D48]"
        >
          Explore Work
          <ArrowDownRight className="h-4 w-4" />
        </button>

        {mode === 'recruiter' ? (
          <button
            type="button"
            onClick={onDownloadResume}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#4F46E5] bg-[#4F46E5]/5 px-5 py-3.5 text-sm font-semibold text-[#4F46E5] transition-colors hover:bg-[#4F46E5] hover:text-white"
          >
            <Download className="h-4 w-4" />
            Download Resume PDF
          </button>
        ) : (
          <a
            href={`mailto:${PROFILE.email}`}
            className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-5 py-3.5 text-sm font-medium text-[#111315] transition-colors hover:border-[#4F46E5]/50 hover:text-[#4F46E5]"
          >
            <Mail className="h-4 w-4" />
            {PROFILE.email}
          </a>
        )}
      </div>
    </section>
  );
}
