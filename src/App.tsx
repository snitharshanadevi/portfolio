import { useEffect, useRef, useState } from 'react';
import { ContactFooter } from './components/ContactFooter';
import { ExperienceTimeline } from './components/ExperienceTimeline';
import { Hero } from './components/Hero';
import { ModeSwitcher } from './components/ModeSwitcher';
import { ProjectDrawer } from './components/ProjectDrawer';
import { ProjectRows } from './components/ProjectRows';
import { PROJECTS, type PortfolioMode, type ProjectItem } from './data/portfolio';
import { gsap, ScrollTrigger, useGSAP } from './lib/gsap';

export function App() {
  const [mode, setMode] = useState<PortfolioMode>('engineer');
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      if (!progressRef.current) return;
      gsap.to(progressRef.current, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.2,
        },
      });
    });
  }, []);

  // Refresh ScrollTrigger whenever dynamic layout, mode, or drawer state changes
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(id);
  }, [mode, selectedSkill, activeProject]);

  // Smooth GSAP morph pulse when switching portfolio mode
  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.fromTo(
        'main',
        { opacity: 0.88, y: 6 },
        { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', clearProps: 'transform,opacity' }
      );
    },
    { dependencies: [mode] }
  );

  const handleExploreClick = () => {
    document.getElementById('work')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDownloadResume = () => {
    window.print();
  };

  const handleNextProject = () => {
    if (!activeProject) return;
    const currentIdx = PROJECTS.findIndex((p) => p.id === activeProject.id);
    const nextIdx = (currentIdx + 1) % PROJECTS.length;
    setActiveProject(PROJECTS[nextIdx]);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#111315]">
      <div
        ref={progressRef}
        aria-hidden="true"
        className="no-print fixed top-0 left-0 z-50 h-[3px] w-full origin-left bg-gradient-to-r from-[#4F46E5] via-[#E11D48] to-[#0D9488]"
        style={{ transform: 'scaleX(0)' }}
      />
      <ModeSwitcher mode={mode} onChange={setMode} />

      <main>
        <Hero
          mode={mode}
          onExploreClick={handleExploreClick}
          onDownloadResume={handleDownloadResume}
        />

        <ProjectRows
          projects={PROJECTS}
          mode={mode}
          selectedSkill={selectedSkill}
          onSelectSkill={setSelectedSkill}
          onOpenProject={setActiveProject}
        />

        <ExperienceTimeline />
      </main>

      <ContactFooter />

      <ProjectDrawer
        project={activeProject}
        onClose={() => setActiveProject(null)}
        onNext={handleNextProject}
      />
    </div>
  );
}

export default App;
