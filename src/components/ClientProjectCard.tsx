import { ViewTransition } from 'react';
import { projectCategoryLabels } from '../portfolio';
import type { ClientProject, Language, Project } from '../types';
import { Icon } from './Icon';
import { PortfolioImage } from './PortfolioImage';
import { ProjectLink } from '../motion/ProjectLink';

interface ClientProjectCardProps {
  entry: ClientProject;
  project?: Project;
  language: Language;
  tone: number;
}

export function ClientProjectCard({ entry, project, language, tone }: ClientProjectCardProps) {
  const arabic = language === 'ar';
  const visit = arabic ? 'زيارة الموقع' : 'Visit website';
  const profile = arabic ? 'بروفايل المشروع' : 'Project profile';
  const caption = (
    <div className="client-project-caption">
      <div>
        <span className="work-category">
          {projectCategoryLabels[entry.kind][language]}
          {entry.archived && ` · ${arabic ? 'رابط سابق' : 'Previous link'}`}
        </span>
        <h3>{entry.name[language]}</h3>
      </div>
      <span className="client-visit">{project ? profile : visit}<Icon /></span>
    </div>
  );

  return (
    <article className={`client-project client-project-tone-${tone}`}>
      {project ? (
        <>
          <ProjectLink href={`/${language}/projects/${entry.id}`} className="client-project-preview" aria-label={`${profile}: ${entry.name[language]}`}>
            <ViewTransition name={`project-entry-${entry.id}-cover`} share={{ 'project-open': 'project-card-dive', default: 'none' }} default="none">
              <div className="client-project-visual asset-surface-light" data-project-visual data-project-entry-name={`project-entry-${entry.id}-cover`}>
                <PortfolioImage image={project.image} title={entry.name[language]} language={language} sizes="(max-width: 480px) 90vw, (max-width: 760px) 45vw, 32vw" />
                <span className="brand-image-count">{project.gallery.length} {arabic ? 'صور' : 'images'}</span>
                <span className="project-launch"><Icon /></span>
              </div>
            </ViewTransition>
            {caption}
          </ProjectLink>
          {entry.url && <a className="client-project-link external-project-link" href={entry.url} target="_blank" rel="noopener noreferrer" aria-label={`${visit}: ${entry.name[language]}`}>{visit}<Icon /></a>}
        </>
      ) : (
        <a href={entry.url} target="_blank" rel="noopener noreferrer" className="client-project-link" aria-label={`${visit}: ${entry.name[language]}`}>
          <div className="client-project-visual client-project-placeholder" aria-hidden="true">
            <div className="browser-bar"><span /><span /><span /><small>{entry.url ? new URL(entry.url).hostname : ''}</small></div>
            <div className="client-project-poster">
              <span className="project-poster-index" dir="ltr">UNIQUE / DIGITAL EXPERIENCES</span>
              <span className="project-monogram" dir="ltr">{entry.name.en.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase()}</span>
              <span className="project-poster-name">{entry.name[language]}</span>
              <span className="poster-orbit" /><Icon name="star" />
            </div>
            <span className="project-launch"><Icon /></span>
          </div>
          {caption}
        </a>
      )}
    </article>
  );
}
