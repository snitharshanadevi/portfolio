import { X } from 'lucide-react';
import { SKILLS, type PortfolioMode } from '../data/portfolio';

interface SkillsFilterProps {
  selectedSkill: string | null;
  onSelectSkill: (skill: string | null) => void;
  mode: PortfolioMode;
}

export function SkillsFilter({ selectedSkill, onSelectSkill, mode }: SkillsFilterProps) {
  return (
    <div className="mb-8 flex flex-wrap items-center gap-2">
      <span className="mr-1 text-xs font-semibold tracking-wider text-[#525866] uppercase">
        Filter by Stack:
      </span>

      <button
        type="button"
        onClick={() => onSelectSkill(null)}
        className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-all ${
          selectedSkill === null
            ? 'border-[#111315] bg-[#111315] text-white'
            : 'border-[#E5E7EB] bg-white text-[#525866] hover:border-[#111315]/40 hover:text-[#111315]'
        }`}
      >
        All
      </button>

      {SKILLS.map((skill) => {
        const isActive = selectedSkill === skill.name;
        const isModeEmphasized =
          (mode === 'engineer' && (skill.group === 'engineering' || skill.group === 'core')) ||
          (mode === 'uiux' && (skill.group === 'design' || skill.group === 'core'));

        return (
          <button
            key={skill.name}
            type="button"
            onClick={() => onSelectSkill(isActive ? null : skill.name)}
            aria-pressed={isActive}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition-all ${
              isActive
                ? 'border-[#4F46E5] bg-[#4F46E5] text-white shadow-xs'
                : isModeEmphasized
                  ? 'border-[#4F46E5]/30 bg-white text-[#111315] hover:border-[#4F46E5]'
                  : 'border-[#E5E7EB] bg-white/70 text-[#525866] hover:border-[#111315]/30 hover:text-[#111315]'
            }`}
          >
            {skill.name}
            {isActive && <X className="h-3 w-3" />}
          </button>
        );
      })}
    </div>
  );
}
