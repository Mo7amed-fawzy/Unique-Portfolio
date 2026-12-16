import { useDeferredValue, useState } from 'react';
import Link from 'next/link';
import catalog from '../../content/client-projects.json';
import { digitalProjects } from '../portfolio';
import type { ClientProject, Language, Project } from '../types';
import { Icon } from './Icon';
import { PortfolioImage } from './PortfolioImage';

const text = {
  ar: {
    kicker: '03 / أعمال خرجت للعالم', title: 'من رؤيتنا،', accent: 'إلى شاشاتهم.',
    description: 'تجارب رقمية لكل منها شخصيتها. اكتشف بروفايل كل مشروع، وشاهد تفاصيله على الكمبيوتر والموبايل.',
    all: 'كل المشاريع', store: 'متاجر إلكترونية', website: 'مواقع', seo: 'SEO',
    search: 'ابحث عن مشروع', placeholder: 'اسم المشروع أو رابط الموقع…',
    visit: 'زيارة الموقع', profile: 'بروفايل المشروع', more: 'اكتشف كل المشاريع', fewer: 'عرض مشاريع أقل',
    empty: 'لا توجد مشاريع مطابقة. جرّب اسمًا آخر أو اختر كل المشاريع.', count: 'مشروع',
    archived: 'رابط سابق', directory: 'المزيد من أعمالنا على الويب', images: 'صور',
    note: 'صور العرض توثّق تصميم المشروع؛ قد يختلف شكل الموقع الحالي مع مرور الوقت.',
  },
  en: {
    kicker: '03 / Out in the world', title: 'Our vision.', accent: 'Their digital world.',
    description: 'Digital experiences with their own character. Explore each project profile, from desktop details to mobile screens.',
    all: 'All projects', store: 'Online stores', website: 'Websites', seo: 'SEO',
    search: 'Search projects', placeholder: 'Project name or website…',
    visit: 'Visit website', profile: 'Project profile', more: 'Explore all projects', fewer: 'Show fewer projects',
    empty: 'No matching projects. Try another name or choose all projects.', count: 'projects',
    archived: 'Previous link', directory: 'More of our work on the web', images: 'images',
    note: 'Project images document the design; live websites may evolve over time.',
  },
};

const kinds = ['all', 'store', 'website', 'seo'] as const;
type Kind = (typeof kinds)[number];
interface PortfolioEntry extends ClientProject {
  project?: Project;
}
const entries: PortfolioEntry[] = [
  ...digitalProjects.map((project) => ({
    id: project.id, name: project.title, url: project.url,
    kind: project.category === 'branding' ? 'website' : project.category,
    archived: false, project,
  })),
  ...catalog.filter((client) => !digitalProjects.some((project) => project.id === client.id)).map((client) => ({ ...client, kind: client.kind as ClientProject['kind'] })),
];

export function ClientPortfolio({ language }: { language: Language }) {
  const [kind, setKind] = useState<Kind>('all');
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(false);
  const deferredQuery = useDeferredValue(query.trim().toLocaleLowerCase());
  const t = text[language];
  const matching = entries.filter((entry) =>
    (kind === 'all' || entry.kind === kind) &&
    `${entry.name.ar} ${entry.name.en} ${entry.url ?? ''}`.toLocaleLowerCase().includes(deferredQuery),
  );
  const visible = expanded || deferredQuery || kind !== 'all' ? matching : matching.slice(0, 6);
  const featured = visible.filter((entry) => entry.project);
  const directory = visible.filter((entry) => !entry.project);

  return (
    <section className="client-portfolio section-space" id="work" aria-labelledby="client-work-heading">
      <div className="container">
        <div className="section-heading">
          <div><p className="section-kicker">{t.kicker}</p><h2 id="client-work-heading">{t.title}<br /><span>{t.accent}</span></h2></div>
          <p className="section-description">{t.description}</p>
        </div>
        <div className="portfolio-toolbar">
          <div className="work-filters" aria-label={language === 'ar' ? 'نوع المشروع' : 'Project type'}>
            {kinds.map((value) => (
              <button type="button" key={value} className={kind === value ? 'active' : ''} aria-pressed={kind === value} onClick={() => setKind(value)}>
                {t[value]}{kind === value && <span className="filter-dot" />}
              </button>
            ))}
          </div>
          <label className="portfolio-search">
            <span className="sr-only">{t.search}</span>
            <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></svg>
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.placeholder} maxLength={120} />
          </label>
        </div>
        <div className="portfolio-results" aria-live="polite"><span>{matching.length} {t.count}</span></div>
        <div id="digital-projects">
          <div className="client-projects">
            {featured.map(({ id, name, url, kind: projectKind, project }) => project && (
              <article className="client-project" key={id}>
                <Link href={`/${language}/projects/${id}`} className="client-project-preview" aria-label={`${t.profile}: ${name[language]}`}>
                  <div className="client-project-visual asset-surface-light">
                    <PortfolioImage image={project.image} title={name[language]} language={language} sizes="(max-width: 480px) 90vw, (max-width: 760px) 45vw, 32vw" />
                    <span className="brand-image-count">{project.gallery.length} {t.images}</span>
                    <span className="project-launch"><Icon /></span>
                  </div>
                  <div className="client-project-caption"><div><span className="work-category">{t[projectKind]}</span><h3>{name[language]}</h3></div><span className="client-visit">{t.profile}<Icon /></span></div>
                </Link>
                {url && <a className="client-project-link external-project-link" href={url} target="_blank" rel="noopener noreferrer" aria-label={`${t.visit}: ${name[language]}`}>{t.visit}<Icon /></a>}
              </article>
            ))}
          </div>
          {directory.length > 0 && (
            <div className="portfolio-directory">
              <h3>{t.directory}</h3>
              <div className="portfolio-directory-grid">
                {directory.map((entry) => (
                  <article className="client-project directory-project" key={entry.id}>
                    <a href={entry.url} target="_blank" rel="noopener noreferrer" className="client-project-link" aria-label={`${t.visit}: ${entry.name[language]}`}>
                      <div><span className="work-category">{t[entry.kind]}{entry.archived ? ` · ${t.archived}` : ''}</span><h4>{entry.name[language]}</h4><span className="directory-domain" dir="ltr">{entry.url ? new URL(entry.url).hostname : ''}</span></div>
                      <Icon />
                    </a>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
        {matching.length === 0 && <p className="portfolio-empty" role="status">{t.empty}</p>}
        {!deferredQuery && kind === 'all' && matching.length > 6 && (
          <button className="portfolio-more button" type="button" aria-expanded={expanded} aria-controls="digital-projects" onClick={() => setExpanded((value) => !value)}>{expanded ? t.fewer : t.more}<span dir="ltr">{expanded ? '−' : `+${matching.length - 6}`}</span></button>
        )}
        <p className="work-note"><span />{t.note}</p>
      </div>
    </section>
  );
}
