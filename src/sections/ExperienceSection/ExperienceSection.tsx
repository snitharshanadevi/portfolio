import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Briefcase, CheckCircle2 } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const EXPERIENCE_HIGHLIGHTS = [
  'Contribute to frontend development for enterprise ERP and business-management applications.',
  'Develop React and TypeScript interfaces using Vite, with reusable components and structured frontend modules.',
  'Build and enhance dynamic UI areas including module navigation, dashboards, and management screens.',
  'Integrate frontend screens with REST APIs and render data from JSON responses.',
  'Work on role-based module and permission interfaces, including CREATE, VIEW, EDIT, DELETE, and PRINT actions.',
  'Use Git-based branch workflows while developing and refining application features.',
];

export function ExperienceSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '.exp-reveal',
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="experienceSection"
      ref={sectionRef}
      className="relative z-20 w-full bg-[#fafafa] border-t border-zinc-200/80 py-20 px-4 sm:px-6 lg:px-12"
    >
      <div className="mx-auto max-w-5xl">
        <div className="exp-reveal mb-12 text-center">
          <p className="text-xs sm:text-sm font-semibold tracking-widest uppercase text-indigo-600">
            Career
          </p>
          <h2
            style={{ fontFamily: "'Syne', 'Inter', sans-serif" }}
            className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight text-zinc-900"
          >
            Professional Experience
          </h2>
        </div>

        <div className="exp-reveal noisy-gradient-card relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-100/85 via-white to-rose-100/80 p-7 sm:p-10">
          <div className="relative z-10 flex flex-col gap-3 border-b border-zinc-900/10 pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm">
                <Briefcase className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-zinc-900">
                  Frontend Developer
                </h3>
                <p className="text-sm sm:text-base font-semibold text-indigo-700">
                  NavaNala Technologies
                </p>
              </div>
            </div>

            <span className="inline-flex w-fit items-center rounded-full bg-white/90 px-4 py-1.5 text-xs sm:text-sm font-semibold text-zinc-800 border border-white shadow-xs">
              Apr 2026 – Present
            </span>
          </div>

          <ul className="relative z-10 mt-6 space-y-3.5">
            {EXPERIENCE_HIGHLIGHTS.map((item) => (
              <li
                key={item}
                className="exp-reveal flex items-start gap-3 text-sm sm:text-base leading-relaxed text-zinc-700"
              >
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-indigo-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
