import { useRef } from 'react';
import { Award, Briefcase, GraduationCap } from 'lucide-react';
import { ACHIEVEMENT, EDUCATION, EXPERIENCE } from '../data/portfolio';
import { gsap, useGSAP } from '../lib/gsap';

export function ExperienceTimeline() {
  const containerRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.exp-card', {
          y: 32,
          scale: 0.98,
          opacity: 0,
          duration: 0.7,
          stagger: 0.14,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 78%',
            once: true,
          },
        });
      });
    },
    { scope: containerRef }
  );

  return (
    <section
      id="experience"
      ref={containerRef}
      className="mx-auto max-w-6xl border-t border-[#E5E7EB] px-4 py-14 sm:px-6 sm:py-20"
    >
      <div className="mb-10">
        <p className="text-xs font-semibold tracking-widest text-[#4F46E5] uppercase">
          Background
        </p>
        <h2 className="font-display mt-1 text-2xl font-bold text-[#111315] sm:text-4xl">
          Experience, Education & Leadership
        </h2>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Experience */}
        <div className="exp-card rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-white via-white to-indigo-50/50 p-6 sm:p-8 lg:col-span-7">
          <div className="flex items-center gap-2.5 text-xs font-semibold tracking-wider text-[#4F46E5] uppercase">
            <Briefcase className="h-4 w-4" />
            Work Experience
          </div>

          {EXPERIENCE.map((exp) => (
            <div key={exp.id} className="mt-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-xl font-bold text-[#111315]">{exp.role}</h3>
                <span className="rounded-full bg-[#F8F9FA] px-3 py-1 font-mono text-xs text-[#525866]">
                  {exp.period}
                </span>
              </div>
              <p className="mt-1 text-sm font-medium text-[#4F46E5]">{exp.company}</p>

              <ul className="mt-5 space-y-3">
                {exp.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-[#525866]">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4F46E5]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Education & Achievement */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          <div className="exp-card rounded-2xl border border-teal-200/80 bg-gradient-to-br from-white to-teal-50/50 p-6 sm:p-7">
            <div className="flex items-center gap-2.5 text-xs font-semibold tracking-wider text-[#0D9488] uppercase">
              <GraduationCap className="h-4 w-4" />
              Education
            </div>
            <h3 className="font-display mt-4 text-lg font-bold text-[#111315]">
              {EDUCATION.degree}
            </h3>
            <p className="mt-1 text-sm text-[#525866]">{EDUCATION.institution}</p>
            <div className="mt-4 flex items-center gap-3 font-mono text-xs text-[#525866]">
              <span className="rounded-full border border-[#E5E7EB] bg-[#F8F9FA] px-3 py-1">
                {EDUCATION.period}
              </span>
              <span className="rounded-full border border-[#E5E7EB] bg-[#F8F9FA] px-3 py-1 font-semibold text-[#111315]">
                CGPA: {EDUCATION.cgpa}
              </span>
            </div>
          </div>

          <div className="exp-card rounded-2xl border border-rose-200/80 bg-gradient-to-br from-white to-rose-50/50 p-6 sm:p-7">
            <div className="flex items-center gap-2.5 text-xs font-semibold tracking-wider text-[#E11D48] uppercase">
              <Award className="h-4 w-4" />
              Achievement
            </div>
            <h3 className="font-display mt-4 text-lg font-bold text-[#111315]">
              {ACHIEVEMENT.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#525866]">
              {ACHIEVEMENT.description}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
