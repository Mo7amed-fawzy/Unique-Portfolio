import { useState } from 'react';
import catalog from '../../content/projects.json';
import { categoryLabels, copy } from '../content';
import type { Language, Project, ServiceId } from '../types';
import { Icon } from './Icon';
import { ProjectDialog } from './ProjectDialog';

const projects: Project[] = catalog.map((project) => ({
  ...project,
  category: project.category as ServiceId,
}));

export function Work({ language }: { language: Language }) {
  const [category, setCategory] = useState<ServiceId | 'all'>('all');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const t = copy[language];
  const visibleProjects = projects.filter(
    (project) => category === 'all' || project.category === category,
  );
  const filters = ['all', 'branding', 'social', 'motion'] as const;

  return (
    <section
      className="work-section section-space"
      id="brand-lab"
      aria-labelledby="work-heading"
    >
      <div className="container">
        <div className="section-heading">
          <div>
            <p className="section-kicker">{t.workKicker}</p>
            <h2 id="work-heading">
              {t.workHeading}
              <br />
              <span>{t.workAccent}</span>
            </h2>
          </div>
          <p className="section-description">{t.workBody}</p>
        </div>
        <div
          className="work-filters"
          aria-label={language === 'ar' ? 'تصفية المشاريع' : 'Filter projects'}
        >
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setCategory(filter)}
              className={category === filter ? 'active' : ''}
              aria-pressed={category === filter}
            >
              {filter === 'all' ? t.all : categoryLabels[filter][language]}
              {category === filter && <span className="filter-dot" />}
            </button>
          ))}
        </div>
        <div className="work-grid" aria-live="polite" key={category}>
          {visibleProjects.map((project, index) => (
            <article
              key={project.id}
              className={`work-card work-card-${project.id}`}
            >
              <button
                className="work-card-button"
                onClick={() => setSelectedProject(project)}
                aria-label={`${t.viewProject}: ${project.title[language]}`}
              >
                <div className="work-image">
                  <img
                    src={project.image}
                    alt={project.title[language]}
                    width="900"
                    height="640"
                    loading="lazy"
                  />
                  <span className="work-image-type">
                    {project.category === 'motion'
                      ? 'ART DIRECTION / STILL CONCEPT'
                      : 'UNIQUE BRAND EXPLORATION'}
                  </span>
                  <span className="work-open">
                    <Icon />
                  </span>
                </div>
                <div className="work-caption">
                  <div>
                    <span className="work-category">
                      {categoryLabels[project.category][language]}
                    </span>
                    <h3>{project.title[language]}</h3>
                  </div>
                  <span className="work-number" dir="ltr">
                    0{index + 1} / 2026
                  </span>
                </div>
              </button>
            </article>
          ))}
        </div>
        <p className="work-note">
          <span />
          {t.workNote}
        </p>
      </div>
      <ProjectDialog
        project={selectedProject}
        language={language}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
