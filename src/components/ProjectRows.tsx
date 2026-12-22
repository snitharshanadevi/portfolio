import { useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { PortfolioMode, ProjectItem } from '../data/portfolio';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';
import { SkillsFilter } from './SkillsFilter';

interface ProjectRowsProps {
  projects: ProjectItem[];
  mode: PortfolioMode;
  selectedSkill: string | null;
  onSelectSkill: (skill: string | null) => void;
  onOpenProject: (project: ProjectItem) => void;
}

export function ProjectRows({
  projects,
  mode,
  selectedSkill,
  onSelectSkill,
  onOpenProject,
}: ProjectRowsProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const [hoveredProject, setHoveredProject] = useState<ProjectItem | null>(null);

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Pinned scroll narrative on desktop when not in reduced-motion and not in recruiter condensed mode
      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        if (mode === 'recruiter') return;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 14%',
            end: '+=380',
            pin: true,
            scrub: 1,
            anticipatePin: 1,
          },
        });

        tl.fromTo(
          '.project-narrative-progress',
          { scaleX: 0 },
          { scaleX: 1, ease: 'none' },
          0
        ).fromTo(
          '.project-row-item',
          { y: 12 },
          { y: 0, stagger: 0.06, ease: 'power2.out' },
          0
        );

        return () => {
          tl.kill();
          ScrollTrigger.refresh();
        };
      });

      // Floating preview card quickTo
      mm.add('(pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
        const preview = previewRef.current;
        if (!preview) return;
        const xTo = gsap.quickTo(preview, 'x', { duration: 0.25, ease: 'power3.out' });
        const yTo = gsap.quickTo(preview, 'y', { duration: 0.25, ease: 'power3.out' });

        const onMove = (e: MouseEvent) => {
          xTo(e.clientX + 24);
          yTo(e.clientY - 70);
        };
        window.addEventListener('mousemove', onMove, { passive: true });
        return () => window.removeEventListener('mousemove', onMove);
      });
    },
    { scope: sectionRef, dependencies: [mode] }
  );

  // Animate row matching state when selectedSkill changes
  useGSAP(
    () => {
      const rows = gsap.utils.toArray<HTMLElement>('.project-row-item');
      rows.forEach((row) => {
        const stackAttr = row.dataset.stack ?? '';
        const matches = !selectedSkill || stackAttr.split('|').includes(selectedSkill);
        gsap.to(row, {
          opacity: matches ? 1 : 0.28,
          scale: matches ? 1 : 0.99,
          duration: 0.3,
          ease: 'power2.out',
        });
      });
    },
    { scope: sectionRef, dependencies: [selectedSkill] }
  );

  const handleRowEnter = contextSafe((project: ProjectItem) => {
    setHoveredProject(project);
    if (previewRef.current) {
      gsap.to(previewRef.current, {
        opacity: 1,
        scale: 1,
        duration: 0.22,
        ease: 'power3.out',
      });
    }
  });

  const handleRowLeave = contextSafe(() => {
    setHoveredProject(null);
    if (previewRef.current) {
      gsap.to(previewRef.current, {
        opacity: 0,
        scale: 0.92,
        duration: 0.18,
        ease: 'power2.in',
      });
    }
  });

  return (
    <section
      id="work"
      ref={sectionRef}
      className="mx-auto max-w-6xl border-t border-[#E5E7EB] px-4 py-14 sm:px-6 sm:py-20"
    >
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-widest text-[#4F46E5] uppercase">
            Selected Work
          </p>
          <h2 className="font-display mt-1 text-2xl font-bold text-[#111315] sm:text-4xl">
            Projects & Case Studies
          </h2>
        </div>
        <p className="max-w-sm text-sm text-[#525866]">
          Click any row to open the interactive case study drawer.
        </p>
      </div>

      {/* Scroll-linked progress hairline */}
      <div className="mb-6 h-[2px] w-full overflow-hidden rounded-full bg-[#E5E7EB]">
        <div
          className="project-narrative-progress h-full w-full origin-left bg-[#4F46E5]"
          style={{ transform: 'scaleX(1)' }}
        />
      </div>

      <SkillsFilter
        selectedSkill={selectedSkill}
        onSelectSkill={onSelectSkill}
        mode={mode}
      />

      <div className="divide-y divide-[#E5E7EB] border-y border-[#E5E7EB]">
        {projects.map((project) => {
          const summary =
            mode === 'engineer'
              ? project.engineerSummary
              : mode === 'uiux'
                ? project.uiuxSummary
                : project.shortDesc;

          return (
            <button
              key={project.id}
              type="button"
              data-stack={project.stack.join('|')}
              onClick={() => onOpenProject(project)}
              onMouseEnter={() => handleRowEnter(project)}
              onMouseLeave={handleRowLeave}
              className="project-row-item group flex w-full cursor-pointer flex-col gap-3 py-6 text-left transition-colors hover:bg-white/80 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-7"
            >
              <div className="flex items-center gap-4 sm:gap-5">
                {project.images.length > 0 ? (
                  <img
                    src={project.images[0]}
                    alt={project.title}
                    className="hidden h-16 w-24 shrink-0 rounded-xl border border-[#E5E7EB] object-cover object-top shadow-xs sm:block"
                    loading="lazy"
                  />
                ) : (
                  <span
                    className={`rounded-lg px-2.5 py-1 font-mono text-xs font-semibold ${project.accentBg} ${project.accentText}`}
                  >
                    {project.index}
                  </span>
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#4F46E5]">
                      {project.index}
                    </span>
                    <h3 className="font-display text-xl font-semibold text-[#111315] transition-all duration-200 group-hover:translate-x-1 group-hover:text-[#4F46E5] sm:text-2xl">
                      {project.title}
                    </h3>
                  </div>
                  <p className="mt-1 max-w-xl text-sm text-[#525866]">{summary}</p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 pl-8 sm:pl-0">
                <div className="flex flex-wrap gap-1.5 sm:justify-end">
                  {project.stack.slice(0, 3).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-[#E5E7EB] bg-[#F8F9FA] px-2.5 py-0.5 text-[11px] font-medium text-[#525866]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#111315] transition-colors group-hover:border-[#4F46E5] group-hover:bg-[#4F46E5] group-hover:text-white">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Floating cursor-following preview card (desktop pointer only) */}
      <div
        ref={previewRef}
        aria-hidden="true"
        className="no-print pointer-events-none fixed top-0 left-0 z-30 hidden w-72 rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-xl md:block"
        style={{ opacity: 0, transform: 'scale(0.92)' }}
      >
        {hoveredProject && (
          <div>
            {hoveredProject.images.length > 0 ? (
              <div className="mb-3 overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F8F9FA]">
                <img
                  src={hoveredProject.images[0]}
                  alt={hoveredProject.title}
                  className="h-36 w-full object-cover object-top"
                />
              </div>
            ) : (
              <div
                className={`mb-3 flex h-24 items-center justify-between rounded-xl px-4 ${hoveredProject.accentBg}`}
              >
                <span className={`font-display text-xs font-bold uppercase ${hoveredProject.accentText}`}>
                  {hoveredProject.category}
                </span>
                <span className="font-mono text-xs text-[#525866]">{hoveredProject.year}</span>
              </div>
            )}
            <p className="font-display text-sm font-semibold text-[#111315]">
              {hoveredProject.title}
            </p>
            <p className="mt-1 line-clamp-2 text-xs text-[#525866]">
              {hoveredProject.shortDesc}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
