import { useState, ViewTransition } from 'react';
import Link from 'next/link';
import { copy } from '../content';
import { brandProjects, sectorLabels } from '../portfolio';
import type { BrandSector, Language } from '../types';
import { Icon } from './Icon';
import { PortfolioImage } from './PortfolioImage';

const filters = ['all', 'commerce', 'healthcare', 'food', 'services'] as const;

export function Work({ language }: { language: Language }) {
  const [sector, setSector] = useState<BrandSector | 'all'>('all');
  const [expanded, setExpanded] = useState(false);
  const t = copy[language];
  const matching = brandProjects.filter((project) => sector === 'all' || project.sector === sector);
  const visible = expanded || sector !== 'all' ? matching : matching.slice(0, 8);

  return (
    <section className="work-section section-space" id="brand-lab" aria-labelledby="work-heading">
      <div className="container">
        <div className="section-heading">
          <div>
            <p className="section-kicker">{t.workKicker}</p>
            <h2 id="work-heading">{t.workHeading}<br /><span>{t.workAccent}</span></h2>
          </div>
          <p className="section-description">{t.workBody}</p>
        </div>
        <div className="work-filters" aria-label={language === 'ar' ? 'تصفية الشعارات حسب المجال' : 'Filter logos by industry'}>
          {filters.map((filter) => (
            <button type="button" key={filter} onClick={() => setSector(filter)} className={sector === filter ? 'active' : ''} aria-pressed={sector === filter}>
              {filter === 'all' ? t.all : sectorLabels[filter][language]}
              {sector === filter && <span className="filter-dot" />}
            </button>
          ))}
        </div>
        <p className="portfolio-results" aria-live="polite">{matching.length} {language === 'ar' ? 'علامة تجارية' : 'brands'}</p>
        <div className="work-grid brand-grid" id="brand-projects">
          {visible.map((project) => (
            <article key={project.id} className="work-card brand-card">
              <Link className="work-card-button" href={`/${language}/projects/${project.id}`} transitionTypes={['project-open']} aria-label={`${t.viewProject}: ${project.title[language]}`}>
                <ViewTransition name={`project-cover-${project.id}`} share="project-cover" default="none">
                <div className={`work-image logo-visual asset-surface-${project.image.surface}`}>
                  <PortfolioImage image={project.image} title={project.title[language]} language={language} sizes="(max-width: 760px) 45vw, 24vw" />
                  <span className="brand-image-count">{project.gallery.length} {language === 'ar' ? 'صور' : 'images'}</span>
                  <span className="work-open"><Icon /></span>
                </div>
                </ViewTransition>
                <div className="work-caption">
                  <div><span className="work-category">{sectorLabels[project.sector][language]}</span><h3>{project.title[language]}</h3></div>
                </div>
              </Link>
            </article>
          ))}
        </div>
        {sector === 'all' && matching.length > 8 && (
          <button className="portfolio-more button" type="button" aria-expanded={expanded} aria-controls="brand-projects" onClick={() => setExpanded((value) => !value)}>
            {language === 'ar' ? expanded ? 'عرض شعارات أقل' : 'اكتشف كل الشعارات' : expanded ? 'Show fewer logos' : 'Explore all logos'}
            <span dir="ltr">{expanded ? '−' : `+${matching.length - 8}`}</span>
          </button>
        )}
      </div>
    </section>
  );
}
