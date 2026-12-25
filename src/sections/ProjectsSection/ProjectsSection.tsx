import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { CheckCircle2, Layers } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ERP_SCREENSHOTS = [
  '/images/erp/Screenshot 2026-12-21 175501.png',
  '/images/erp/Screenshot 2026-12-21 175538.png',
  '/images/erp/Screenshot 2026-12-21 175639.png',
  '/images/erp/Screenshot 2026-12-21 175733.png',
];

const ERP_HIGHLIGHTS = [
  'React + TypeScript frontend for an embedded/IoT enterprise ERP application.',
  'Implemented dynamic module navigation and role-based permission UI driven by API data.',
  'Worked with parent-child module structures and permission states for CREATE, VIEW, EDIT, DELETE, and PRINT.',
  'Focused on responsive, maintainable interfaces and API-driven data rendering.',
];

const SHOWCASE_PROJECTS = [
  {
    id: 'bakery',
    title: 'Artisan Bakery — Brand Showcase',
    tag: 'React · TypeScript · CSS',
    url: 'artisan-bakery.app',
    accent: 'bg-gradient-to-br from-amber-100/85 via-white to-orange-100/80',
    description:
      'Visual storytelling, pastry showcases, interactive landing page elements, and responsive layouts.',
    images: [
      '/images/bakery/Screenshot 2026-12-22 102317.png',
      '/images/bakery/Screenshot 2026-12-22 102359.png',
      '/images/bakery/Screenshot 2026-12-22 102446.png',
    ],
  },
  {
    id: 'jewellery',
    title: 'Aurevya — Jewellery E-commerce',
    tag: 'React · TypeScript · Vite',
    url: 'aurevya-jewels.app',
    accent: 'bg-gradient-to-br from-rose-100/85 via-white to-pink-100/80',
    description:
      'Customer registration/login, product presentation, UPI payment flow UI, and order tracking.',
    images: [
      '/images/jweles-ecomemrce/Screenshot 2026-12-22 094135.png',
      '/images/jweles-ecomemrce/Screenshot 2026-12-22 094224.png',
      '/images/jweles-ecomemrce/Screenshot 2026-12-22 094256.png',
    ],
  },
  {
    id: 'travel',
    title: 'Travel Dreamscape',
    tag: 'UI/UX · Responsive Web',
    url: 'travel-dreamscape.app',
    accent: 'bg-gradient-to-br from-sky-100/85 via-white to-teal-100/80',
    description:
      'Destination discovery, curated travel itineraries, and immersive visual layouts.',
    images: [
      '/images/travel dreamscape/Screenshot 2026-12-22 100007.png',
      '/images/travel dreamscape/Screenshot 2026-12-22 100036.png',
      '/images/travel dreamscape/Screenshot 2026-12-22 100110.png',
    ],
  },
];

const OTHER_PROJECTS = [
  {
    title: 'Quiz Application Using Qt',
    description:
      'Worked on UI/UX and frontend development for a cross-platform quiz application for a placement team.',
    accent: 'bg-gradient-to-br from-sky-100/85 via-white to-indigo-100/80',
    tag: 'UI/UX & Frontend',
  },
  {
    title: 'IMMIX-AI Enhanced Matchmaking Platform',
    description:
      'Worked on MongoDB database management for a matchmaking website with location tracking and profile matching.',
    accent: 'bg-gradient-to-br from-rose-100/85 via-white to-amber-100/80',
    tag: 'MongoDB & Data',
  },
  {
    title: 'Auth Flow Mailer',
    description:
      'Worked on UI/UX and frontend design for a centralized organizational mailing system.',
    accent: 'bg-gradient-to-br from-teal-100/85 via-white to-emerald-100/80',
    tag: 'UI/UX & Frontend',
  },
];

export function ProjectsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeImg, setActiveImg] = useState(0);
  const [showcaseIdx, setShowcaseIdx] = useState<Record<string, number>>({
    bakery: 0,
    jewellery: 0,
    travel: 0,
  });

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray<HTMLElement>('.proj-reveal').forEach((el) => {
          gsap.fromTo(
            el,
            { y: 32, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.65,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: el,
                start: 'top 88%',
                once: true,
              },
            }
          );
        });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="projectsSection"
      ref={sectionRef}
      className="relative z-20 w-full bg-white border-t border-zinc-200/80 py-20 px-4 sm:px-6 lg:px-12"
    >
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <div className="proj-reveal mb-12 text-center">
          <p className="text-xs sm:text-sm font-semibold tracking-widest uppercase text-indigo-600">
            Selected Work
          </p>
          <h2
            style={{ fontFamily: "'Syne', 'Inter', sans-serif" }}
            className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight text-zinc-900"
          >
            Selected Project
          </h2>
        </div>

        {/* Featured Project + Device Mockup */}
        <div className="proj-reveal noisy-gradient-card relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-100/80 via-white to-sky-100/80 p-6 sm:p-10">
          <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12">
            {/* Left: Details */}
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-indigo-700 border border-white shadow-xs">
                <Layers className="h-3.5 w-3.5" />
                Enterprise ERP
              </span>

              <h3 className="mt-4 text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900">
                Enterprise ERP – Embedded / IoT Management Platform
              </h3>

              <ul className="mt-5 space-y-3">
                {ERP_HIGHLIGHTS.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm sm:text-base leading-relaxed text-zinc-700"
                  >
                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-indigo-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: Browser Mockup */}
            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-xl">
                {/* Browser Top Bar */}
                <div className="flex items-center justify-between border-b border-zinc-200/80 bg-zinc-100/90 px-4 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  </div>
                  <span className="rounded-md bg-white px-3 py-0.5 text-[11px] font-medium text-zinc-500 border border-zinc-200/60">
                    erp.navanala.app
                  </span>
                  <span className="w-8" />
                </div>

                {/* Active Screenshot */}
                <div className="bg-zinc-50">
                  <img
                    src={ERP_SCREENSHOTS[activeImg]}
                    alt={`Enterprise ERP screenshot ${activeImg + 1}`}
                    className="h-60 sm:h-80 w-full object-cover object-top"
                  />
                </div>
              </div>

              {/* Thumbnail Switcher */}
              <div className="mt-3 grid grid-cols-4 gap-2.5">
                {ERP_SCREENSHOTS.map((src, idx) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setActiveImg(idx)}
                    className={`overflow-hidden rounded-xl border-2 transition-all cursor-pointer ${
                      activeImg === idx
                        ? 'border-indigo-600 shadow-sm scale-[1.02]'
                        : 'border-white/80 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={src}
                      alt={`ERP preview ${idx + 1}`}
                      className="h-14 w-full object-cover object-top"
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Web Showcase Projects (Bakery, Jewellery E-commerce, Travel Dreamscape) */}
        <div className="mt-16">
          <h3
            style={{ fontFamily: "'Syne', 'Inter', sans-serif" }}
            className="proj-reveal mb-6 text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 text-center sm:text-left"
          >
            Web Showcase Projects
          </h3>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {SHOWCASE_PROJECTS.map((proj) => {
              const current = showcaseIdx[proj.id] ?? 0;
              return (
                <div
                  key={proj.id}
                  className={`proj-reveal noisy-gradient-card relative overflow-hidden rounded-3xl p-5 sm:p-6 transition-all duration-300 hover:-translate-y-1.5 ${proj.accent}`}
                >
                  {/* Mini Browser Mockup */}
                  <div className="relative z-10 overflow-hidden rounded-2xl border border-zinc-200/90 bg-white shadow-md">
                    <div className="flex items-center justify-between border-b border-zinc-200/80 bg-zinc-100/90 px-3 py-2">
                      <div className="flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full bg-rose-400" />
                        <span className="h-2 w-2 rounded-full bg-amber-400" />
                        <span className="h-2 w-2 rounded-full bg-emerald-400" />
                      </div>
                      <span className="rounded bg-white px-2 py-0.5 text-[10px] font-medium text-zinc-500 border border-zinc-200/60">
                        {proj.url}
                      </span>
                      <span className="w-6" />
                    </div>
                    <img
                      src={proj.images[current]}
                      alt={`${proj.title} screenshot ${current + 1}`}
                      className="h-44 w-full object-cover object-top"
                      loading="lazy"
                    />
                  </div>

                  {/* Thumbnail Switcher */}
                  <div className="relative z-10 mt-2.5 grid grid-cols-3 gap-2">
                    {proj.images.map((src, idx) => (
                      <button
                        key={src}
                        type="button"
                        onClick={() =>
                          setShowcaseIdx((prev) => ({ ...prev, [proj.id]: idx }))
                        }
                        className={`overflow-hidden rounded-lg border-2 transition-all cursor-pointer ${
                          current === idx
                            ? 'border-indigo-600 shadow-xs'
                            : 'border-white/80 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={src}
                          alt={`${proj.title} preview ${idx + 1}`}
                          className="h-10 w-full object-cover object-top"
                          loading="lazy"
                        />
                      </button>
                    ))}
                  </div>

                  <span className="relative z-10 mt-4 inline-block rounded-full bg-white/85 px-3 py-1 text-[11px] font-semibold text-zinc-800 border border-white shadow-xs">
                    {proj.tag}
                  </span>
                  <h4 className="relative z-10 mt-3 text-lg font-bold text-zinc-900">
                    {proj.title}
                  </h4>
                  <p className="relative z-10 mt-1.5 text-sm leading-relaxed text-zinc-700">
                    {proj.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Other Projects */}
        <div className="mt-16">
          <h3
            style={{ fontFamily: "'Syne', 'Inter', sans-serif" }}
            className="proj-reveal mb-6 text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 text-center sm:text-left"
          >
            Other Projects
          </h3>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {OTHER_PROJECTS.map((proj) => (
              <div
                key={proj.title}
                className={`proj-reveal noisy-gradient-card relative overflow-hidden rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1.5 ${proj.accent}`}
              >
                <span className="relative z-10 inline-block rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-zinc-800 border border-white shadow-xs">
                  {proj.tag}
                </span>
                <h4 className="relative z-10 mt-4 text-lg font-bold text-zinc-900">
                  {proj.title}
                </h4>
                <p className="relative z-10 mt-2 text-sm leading-relaxed text-zinc-700">
                  {proj.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
