import { useEffect, useRef } from 'react';
import { ArrowRight, CheckCircle2, X } from 'lucide-react';
import type { ProjectItem } from '../data/portfolio';
import { gsap, useGSAP } from '../lib/gsap';

interface ProjectDrawerProps {
  project: ProjectItem | null;
  onClose: () => void;
  onNext: () => void;
}

export function ProjectDrawer({ project, onClose, onNext }: ProjectDrawerProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!project || !panelRef.current || !overlayRef.current) return;
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      gsap.fromTo(
        overlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: reduceMotion ? 0 : 0.25, ease: 'power2.out' }
      );

      gsap.fromTo(
        panelRef.current,
        { x: reduceMotion ? 0 : '100%' },
        { x: '0%', duration: reduceMotion ? 0 : 0.4, ease: 'power3.out' }
      );
    },
    { dependencies: [project?.id] }
  );

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-project-title"
      className="no-print fixed inset-0 z-50 flex justify-end bg-[#111315]/30 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        className="flex h-full w-full max-w-xl flex-col justify-between overflow-y-auto border-l border-[#E5E7EB] bg-white p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
            <span className="font-mono text-xs font-semibold text-[#4F46E5]">
              CASE STUDY {project.index} · {project.year}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close case study"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] text-[#111315] transition-colors hover:bg-[#F8F9FA]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6">
            <span
              className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${project.accentBg} ${project.accentText}`}
            >
              {project.category}
            </span>
            <h2
              id="drawer-project-title"
              className="font-display mt-3 text-2xl font-bold text-[#111315] sm:text-3xl"
            >
              {project.title}
            </h2>
            <p className="mt-1 text-sm font-medium text-[#525866]">
              Client / Context: {project.client}
            </p>
          </div>

          <div className="mt-7 space-y-6">
            {project.images.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold tracking-wider text-[#525866] uppercase">
                  Project Screenshots
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {project.images.map((src, idx) => (
                    <div
                      key={src}
                      className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F8F9FA]"
                    >
                      <img
                        src={src}
                        alt={`${project.title} screenshot ${idx + 1}`}
                        className="h-36 w-full object-cover object-top transition-transform duration-300 hover:scale-105"
                        loading="lazy"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h3 className="text-xs font-semibold tracking-wider text-[#525866] uppercase">
                Problem
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#111315]">{project.problem}</p>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-wider text-[#525866] uppercase">
                My Role
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#111315]">{project.role}</p>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-wider text-[#525866] uppercase">
                Architecture & UI Highlights
              </h3>
              <ul className="mt-3 space-y-2.5">
                {project.architectureHighlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[#111315]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4F46E5]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-wider text-[#525866] uppercase">
                Tech Stack
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-[#E5E7EB] bg-[#F8F9FA] px-3 py-1 text-xs font-medium text-[#111315]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-[#E5E7EB] pt-5">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer text-sm font-medium text-[#525866] hover:text-[#111315]"
          >
            Close
          </button>
          <button
            type="button"
            onClick={onNext}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#111315] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4F46E5]"
          >
            Next Project
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
