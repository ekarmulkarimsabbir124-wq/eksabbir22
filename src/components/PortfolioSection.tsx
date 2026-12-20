import {useEffect, useState} from 'react';
import {ArrowUpRight, ImageIcon, X} from 'lucide-react';
import {
  PORTFOLIO_CATEGORIES,
  type PortfolioCategory,
  type PortfolioProject,
  type SiteContent,
} from '../data/defaultSiteContent';
import {Reveal} from './Reveal';

function ProjectPhoto({
  project,
  className = '',
}: {
  project: PortfolioProject;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [project.imageUrl]);

  if (!project.imageUrl || failed) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-[#141414] text-[#8f8f8f] ${className}`}
      >
        <ImageIcon className="h-6 w-6" aria-hidden="true" />
        <span className="px-4 text-center text-[13px] font-medium text-[#d4d4d4]">
          {project.title}
        </span>
      </div>
    );
  }

  return (
    <img
      src={project.imageUrl}
      alt={project.imageAlt || project.title}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`block h-full w-full object-cover ${className}`}
    />
  );
}

interface PortfolioSectionProps {
  section: SiteContent['portfolioSection'];
  onRequestProject: (subject: string) => void;
}

export function PortfolioSection({section, onRequestProject}: PortfolioSectionProps) {
  const [activeCategory, setActiveCategory] = useState<PortfolioCategory>('All Projects');
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  const visibleProjects =
    activeCategory === 'All Projects'
      ? section.items
      : section.items.filter((project) => project.category === activeCategory);

  return (
    <section id="portfolio" className="border-t border-[#1e1e1e] py-20 sm:py-28">
      <div className="mx-auto w-full max-w-[1200px] px-6 sm:px-8">
        <Reveal>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-[540px]">
              <p className="text-[12.5px] font-medium tracking-[0.14em] text-[#b5b5b5]">
                {section.eyebrow}
              </p>
              <h2 className="mt-3 font-display text-[36px] font-bold leading-[1.1] tracking-[-0.025em] text-white sm:text-[46px]">
                {section.title}
              </h2>
              <p className="mt-4 text-[15.5px] leading-[1.68] text-[#b5b5b5]">
                {section.description}
              </p>
            </div>
          </div>

          <div
            className="mt-9 flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Filter projects by category"
          >
            {PORTFOLIO_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`whitespace-nowrap shrink-0 rounded-full border px-4 py-2 text-[13px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    isActive
                      ? 'border-white bg-white text-black'
                      : 'border-[#333333] bg-[#0a0a0a] text-[#b5b5b5] hover:border-white/60 hover:text-white'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </Reveal>

        {visibleProjects.length === 0 ? (
          <div className="mt-10 rounded-[16px] border border-[#262626] bg-[#101010] px-6 py-14 text-center text-[15px] text-[#9e9e9e]">
            No projects in this category yet. Add one from the Admin panel.
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {visibleProjects.map((project, index) => (
              <Reveal key={project.id} delayMs={index * 40}>
                <article className="group flex h-full flex-col overflow-hidden rounded-[16px] border border-[#262626] bg-[#101010] transition-colors duration-200 hover:border-[#555555]">
                  <div className="aspect-[4/3] w-full overflow-hidden border-b border-[#222222] bg-[#141414]">
                    <ProjectPhoto
                      project={project}
                      className="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center gap-2 text-[12.5px] text-[#9e9e9e]">
                      <span>{project.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{project.year}</span>
                    </div>

                    <h3 className="mt-2 font-display text-[21px] font-semibold tracking-[-0.015em] text-white">
                      {project.title}
                    </h3>

                    <p className="mt-2.5 flex-1 text-[14.5px] leading-[1.6] text-[#b5b5b5]">
                      {project.description}
                    </p>

                    <div className="mt-6 pt-1">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="inline-flex items-center gap-1.5 text-[14px] font-medium text-white transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                      >
                        View Project
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </button>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>

      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-[3px] animate-backdrop-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="portfolio-modal-title"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-[680px] overflow-y-auto rounded-[20px] border border-[#333333] bg-[#0e0e0e] shadow-2xl animate-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedProject(null)}
              aria-label="Close project preview"
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-[#333333] bg-black/80 text-white transition-colors hover:bg-white hover:text-black"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="aspect-[4/3] w-full overflow-hidden border-b border-[#262626] bg-[#141414]">
              <ProjectPhoto project={selectedProject} />
            </div>

            <div className="p-7 sm:p-9">
              <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#b5b5b5]">
                <span>{selectedProject.category}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{selectedProject.year}</span>
                {selectedProject.client && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{selectedProject.client}</span>
                  </>
                )}
              </div>

              <h3
                id="portfolio-modal-title"
                className="mt-2 font-display text-[30px] font-bold tracking-[-0.025em] text-white sm:text-[34px]"
              >
                {selectedProject.title}
              </h3>

              <p className="mt-4 text-[15.5px] leading-[1.7] text-[#d4d4d4]">
                {selectedProject.details || selectedProject.description}
              </p>

              {(selectedProject.role || selectedProject.deliverables.length > 0) && (
                <div className="mt-6 flex flex-col gap-2 border-t border-[#262626] pt-5 text-[14px] text-[#b5b5b5] sm:flex-row sm:gap-8">
                  {selectedProject.role && (
                    <div>
                      <span className="text-[#808080]">Role: </span>
                      <span className="text-white">{selectedProject.role}</span>
                    </div>
                  )}
                  {selectedProject.deliverables.length > 0 && (
                    <div>
                      <span className="text-[#808080]">Deliverables: </span>
                      <span className="text-white">
                        {selectedProject.deliverables.join(', ')}
                      </span>
                    </div>
                  )}
                </div>
              )}

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const subject = `Project inquiry: ${selectedProject.title}`;
                    setSelectedProject(null);
                    onRequestProject(subject);
                  }}
                  className="rounded-full border border-white bg-white px-7 py-2.5 text-[14px] font-medium text-black transition-colors hover:bg-transparent hover:text-white"
                >
                  Start a similar project
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="rounded-full border border-[#333333] px-6 py-2.5 text-[14px] font-medium text-[#b5b5b5] transition-colors hover:border-white hover:text-white"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
