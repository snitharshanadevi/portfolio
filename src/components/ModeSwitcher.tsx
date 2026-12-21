import { Code2, FileText, Sparkles } from 'lucide-react';
import type { PortfolioMode } from '../data/portfolio';

interface ModeSwitcherProps {
  mode: PortfolioMode;
  onChange: (mode: PortfolioMode) => void;
}

const MODES: {
  id: PortfolioMode;
  label: string;
  shortLabel: string;
  icon: typeof Code2;
  activeClass: string;
}[] = [
  {
    id: 'engineer',
    label: 'Engineer Mode',
    shortLabel: 'Engineer',
    icon: Code2,
    activeClass: 'bg-[#4F46E5] text-white shadow-xs',
  },
  {
    id: 'uiux',
    label: 'UI/UX Mode',
    shortLabel: 'UI/UX',
    icon: Sparkles,
    activeClass: 'bg-[#E11D48] text-white shadow-xs',
  },
  {
    id: 'recruiter',
    label: 'Recruiter Quick-View',
    shortLabel: 'Recruiter',
    icon: FileText,
    activeClass: 'bg-[#0D9488] text-white shadow-xs',
  },
];

export function ModeSwitcher({ mode, onChange }: ModeSwitcherProps) {
  return (
    <header className="no-print sticky top-4 z-40 mx-auto flex w-full max-w-6xl items-center justify-between px-4 sm:px-6">
      <a
        href="#top"
        className="hidden items-center gap-2 rounded-full border border-[#E5E7EB] bg-white/90 px-4 py-2 text-xs font-semibold tracking-tight text-[#111315] shadow-xs backdrop-blur-xs transition-colors hover:border-[#4F46E5]/40 sm:inline-flex"
      >
        <span className="h-2 w-2 rounded-full bg-[#4F46E5]" />
        Nitharshana Devi S
      </a>

      <nav
        aria-label="Portfolio lens mode"
        className="mx-auto flex items-center gap-1 rounded-full border border-[#E5E7EB] bg-white/95 p-1 shadow-sm backdrop-blur-xs sm:mx-0"
      >
        {MODES.map((item) => {
          const Icon = item.icon;
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              aria-pressed={active}
              className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-200 sm:px-3.5 sm:text-sm ${
                active
                  ? item.activeClass
                  : 'text-[#525866] hover:bg-[#F8F9FA] hover:text-[#111315]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{item.label}</span>
              <span className="sm:hidden">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
