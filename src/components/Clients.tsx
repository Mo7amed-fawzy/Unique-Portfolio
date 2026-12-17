import { ViewTransition } from 'react';
import { brandProjects, digitalProjects } from '../portfolio';
import type { Language } from '../types';
import { PortfolioImage } from './PortfolioImage';
import { ProjectLink } from '../motion/ProjectLink';

const clients = [...brandProjects, ...digitalProjects].flatMap((project) => {
  const logo = project.gallery.find((image) => image.kind === 'logo');
  return logo ? [{ project, logo }] : [];
});

const darkLogoClients = new Set(['client-03', 'client-09', 'client-12', 'client-18', 'client-05']);

const text = {
  ar: {
    kicker: '04 / عملاؤنا',
    heading: 'علامات اشتغلنا معاها،',
    accent: 'وبقوا جزء من حكايتنا.',
    description: 'من المتاجر إلى العيادات والخدمات، لكل علامة بصمتها. اضغط على أي شعار واكتشف المشروع وتفاصيله.',
    count: 'علامة تجارية',
    profile: 'اكتشف مشروع',
  },
  en: {
    kicker: '04 / Our clients',
    heading: 'Brands we’ve worked with.',
    accent: 'Part of our story.',
    description: 'From stores to clinics and services, every brand has its own character. Select a logo to explore the project behind it.',
    count: 'brands',
    profile: 'Explore the project for',
  },
};

export function Clients({ language }: { language: Language }) {
  const t = text[language];

  return (
    <section className="clients-section section-space" id="clients" aria-labelledby="clients-heading">
      <span id="brand-lab" className="clients-legacy-anchor" aria-hidden="true" />
      <div className="container">
        <div className="section-heading">
          <div>
            <p className="section-kicker">{t.kicker}</p>
            <h2 id="clients-heading">{t.heading}<br /><span>{t.accent}</span></h2>
          </div>
          <p className="section-description">{t.description}</p>
        </div>
        <p className="clients-count">{clients.length} {t.count}</p>
        <ul className="client-logo-list">
          {clients.map(({ project, logo }) => (
            <li className="client-logo-card" key={project.id}>
              <ProjectLink className="client-logo-link" href={`/${language}/projects/${project.id}`} aria-label={`${t.profile} ${project.title[language]}`}>
                <ViewTransition name={`project-entry-${project.id}-logo`} share={{ 'project-open': 'project-card-dive', default: 'none' }} default="none">
                  <div className={`client-logo-visual asset-surface-${darkLogoClients.has(project.id) ? 'dark' : logo.surface}`} data-project-visual data-project-entry-name={`project-entry-${project.id}-logo`}>
                    <PortfolioImage image={logo} title={project.title[language]} language={language} sizes="(max-width: 480px) 40vw, (max-width: 760px) 28vw, (max-width: 1100px) 21vw, 14vw" />
                  </div>
                </ViewTransition>
                <span className="client-logo-name">{project.title[language]}</span>
              </ProjectLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
