import { useMemo, useState } from 'react';
import {
  PROJECT_FILTERS,
  type HubProject,
  type ProjectCategory,
} from '../data/projects';

export interface ProjectHubGridProps {
  projects: HubProject[];
}

export default function ProjectHubGrid({ projects }: ProjectHubGridProps) {
  const [activeFilter, setActiveFilter] = useState<'todos' | ProjectCategory>('todos');

  const filtered = useMemo(() => {
    if (activeFilter === 'todos') return projects;
    return projects.filter((p) => p.category === activeFilter);
  }, [projects, activeFilter]);

  const activeLabel =
    PROJECT_FILTERS.find((f) => f.id === activeFilter)?.label ?? 'Todos';

  return (
    <div className="hub-explorer">
      <div className="hub-toolbar">
        <div className="glossary-chips" role="group" aria-label="Filtrar projetos por categoria">
          {PROJECT_FILTERS.map((filter) => {
            const selected = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                className="glossary-chip"
                aria-pressed={selected}
                onClick={() => setActiveFilter(filter.id)}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
        <p className="glossary-status" aria-live="polite" style={{ margin: 0 }}>
          {filtered.length} {filtered.length === 1 ? 'item exibido' : 'itens exibidos'}
          {activeFilter !== 'todos' ? ` em "${activeLabel}".` : ' no hub.'}
        </p>
      </div>

      <div className={filtered.length === 1 ? 'grid-2 glossary-grid-single' : 'grid-3'}>
        {filtered.map((project) => {
          const isAssociated = project.category === 'associado';
          const isOpenSource = project.category === 'open-source';
          const cardClass = isAssociated
            ? 'm3-card tonal-secondary hub-project-card'
            : isOpenSource
              ? 'm3-card tonal-primary hub-project-card'
              : 'm3-card hub-project-card';

          return (
            <article
              key={project.id}
              className={cardClass}
              data-project-card="true"
              data-project-category={project.category}
            >
              <div>
                <div className="hub-card-badges">
                  <span className="studio-badge">{project.categoryLabel}</span>
                  <span className="card-code">{project.extension}</span>
                </div>
                <h3 style={{ marginTop: 12, marginBottom: 8 }}>{project.title}</h3>
                <p>{project.summary}</p>
                {project.note && <p className="hub-project-note">{project.note}</p>}
              </div>

              <div className="hub-card-footer">
                <div className="hub-meta-line">
                  <span>{project.statusLabel}</span>
                  <span>{project.license}</span>
                </div>
                <div className="hero-actions" style={{ marginBottom: 0 }}>
                  {project.links.map((link, idx) => (
                    <a
                      key={link.href + link.label}
                      href={link.href}
                      target={link.external ? '_blank' : undefined}
                      rel={link.external ? 'noopener noreferrer' : undefined}
                      className={idx === 0 ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm'}
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
