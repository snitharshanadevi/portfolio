export interface SkillGroup {
  category: string;
  items: readonly string[];
}

export const SKILL_GROUPS: readonly SkillGroup[] = [
  {
    category: 'Frontend Development',
    items: ['HTML5', 'CSS3', 'JavaScript (ES6+)', 'TypeScript', 'React.js', 'Next.js'],
  },
  {
    category: 'Styling & Motion',
    items: ['Tailwind CSS', 'Responsive Web Design', 'CSS Flexbox', 'CSS Grid', 'GSAP'],
  },
  {
    category: 'State & Data Fetching',
    items: ['React Hooks', 'Context API', 'Redux Toolkit', 'Zustand', 'TanStack Query'],
  },
  {
    category: 'Backend & APIs',
    items: ['ASP.NET Core Web API', 'Node.js', 'REST API Integration', 'JSON', 'CRUD Operations'],
  },
  {
    category: 'Database',
    items: ['PostgreSQL', 'MongoDB', 'SQL Fundamentals'],
  },
  {
    category: 'Tools & Platforms',
    items: [
      'Git',
      'GitHub',
      'Vite',
      'npm',
      'Visual Studio Code',
      'Visual Studio',
      'Swagger',
      'Chrome DevTools',
    ],
  },
  {
    category: 'UI/UX Design',
    items: ['Figma', 'Canva', 'Wireframing', 'Prototyping', 'UI Implementation'],
  },
] as const;
