import type { ProjectItem } from '../data/projects';
import { Carousel } from './Carousel';

interface ProjectCardProps {
  project: ProjectItem;
  reversed: boolean;
}

export function ProjectCard({ project, reversed }: ProjectCardProps) {
  const hasScreenshots = project.screenshots.length > 0;

  return (
    <article className="project-row grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
      {/* Visual column */}
      <div className={`lg:col-span-7 ${reversed ? 'lg:order-2' : 'lg:order-1'}`}>
        {hasScreenshots ? (
          <Carousel images={project.screenshots} projectTitle={project.title} />
        ) : (
          <div className="group relative aspect-[16/10] w-full overflow-hidden">
            <div
              data-parallax-img
              className={`absolute inset-x-0 -top-[8%] flex h-[116%] w-full flex-col items-center justify-center p-8 text-center will-change-transform ${
                project.placeholderGradient ?? 'bg-gradient-to-br from-indigo-100 via-zinc-100 to-rose-100'
              }`}
              role="img"
              aria-label={`${project.title} visual preview placeholder`}
            >
              <span className="text-xs font-semibold uppercase tracking-[0.3em] text-indigo-600">
                Preview coming soon
              </span>
              <p className="font-display mt-3 text-3xl font-extrabold tracking-tight text-zinc-900 transition-transform duration-700 ease-out group-hover:scale-105 sm:text-4xl">
                {project.title.split('–')[0].trim()}
              </p>
              <p className="mt-2 text-sm text-zinc-600">{project.tagline}</p>
            </div>
          </div>
        )}
      </div>

      {/* Text column */}
      <div
        className={`project-text lg:col-span-5 ${reversed ? 'lg:order-1 lg:pr-4' : 'lg:order-2 lg:pl-4'}`}
      >
        <p className="font-mono text-sm font-semibold tracking-widest text-indigo-600">
          {project.index}
        </p>
        <h3 className="font-display mt-3 text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl">
          {project.title}
        </h3>
        <p className="mt-2 text-sm font-medium text-zinc-500">{project.tagline}</p>
        <p className="mt-6 text-base leading-relaxed text-zinc-600">{project.description}</p>
        <p className="mt-6 border-t border-zinc-200 pt-5 text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500">
          {project.techStack.join(' / ')}
        </p>
      </div>
    </article>
  );
}
