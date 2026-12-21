import { useEffect, useState } from 'react';
import { ContactFooter } from './components/ContactFooter';
import { ExperienceTimeline } from './components/ExperienceTimeline';
import { Hero } from './components/Hero';
import { ModeSwitcher } from './components/ModeSwitcher';
import { ProjectDrawer } from './components/ProjectDrawer';
import { ProjectRows } from './components/ProjectRows';
import { PROJECTS, type PortfolioMode, type ProjectItem } from './data/portfolio';
import { ScrollTrigger } from './lib/gsap';

export function App() {
  const [mode, setMode] = useState<PortfolioMode>('engineer');
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  // Refresh ScrollTrigger whenever dynamic layout, mode, or drawer state changes
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(id);
  }, [mode, selectedSkill, activeProject]);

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
