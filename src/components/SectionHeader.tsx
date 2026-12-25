interface SectionHeaderProps {
  id: string;
  label: string;
  heading?: string;
  className?: string;
}

export function SectionHeader({ id, label, heading, className = '' }: SectionHeaderProps) {
  return (
    <div className={className}>
      <p
        id={heading ? undefined : id}
        className="text-xs font-semibold uppercase tracking-[0.3em] text-indigo-600"
      >
        {label}
      </p>
      {heading ? (
        <h2
          id={id}
          className="font-display mt-4 text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl md:text-5xl"
        >
          {heading}
        </h2>
      ) : null}
    </div>
  );
}
