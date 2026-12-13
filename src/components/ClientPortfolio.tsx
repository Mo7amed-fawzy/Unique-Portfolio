import { useDeferredValue, useState } from 'react';
import catalog from '../../content/client-projects.json';
import type { Language } from '../types';
import { Icon } from './Icon';

const text = {
  ar: {
    kicker: '03 / أعمال خرجت للعالم',
    title: 'من رؤيتنا،',
    accent: 'إلى شاشاتهم.',
    description:
      'مواقع ومتاجر بتجارب مختلفة. اكتشف المشاريع، وشف التصميم وهو بيشتغل في عالمه الحقيقي.',
    all: 'كل المشاريع',
    store: 'متاجر إلكترونية',
    website: 'مواقع',
    seo: 'SEO',
    search: 'ابحث عن مشروع',
    placeholder: 'اسم المشروع أو رابط الموقع…',
    visit: 'زيارة الموقع',
    more: 'اكتشف كل المشاريع',
    fewer: 'عرض مشاريع أقل',
    empty: 'لا توجد مشاريع مطابقة. جرّب اسمًا آخر أو اختر كل المشاريع.',
    count: 'مشروع',
    archived: 'رابط سابق',
    note: 'قد تتغير المواقع بمرور الوقت؛ النسخ الحالية قد تختلف عن التصميم وقت التسليم.',
  },
  en: {
    kicker: '03 / Out in the world',
    title: 'Our vision.',
    accent: 'Their digital world.',
    description:
      'Different brands. Distinctive digital experiences. Explore the websites and stores in their own world.',
    all: 'All projects',
    store: 'Online stores',
    website: 'Websites',
    seo: 'SEO',
    search: 'Search projects',
    placeholder: 'Project name or website…',
    visit: 'Visit website',
    more: 'Explore all projects',
    fewer: 'Show fewer projects',
    empty: 'No matching projects. Try another name or choose all projects.',
    count: 'projects',
    archived: 'Previous link',
    note: 'Live websites evolve; their current appearance may differ from the original delivered design.',
  },
};

const kinds = ['all', 'store', 'website', 'seo'] as const;
type Kind = (typeof kinds)[number];

export function ClientPortfolio({ language }: { language: Language }) {
  const [kind, setKind] = useState<Kind>('all');
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(false);
  const deferredQuery = useDeferredValue(query.trim().toLocaleLowerCase());
  const t = text[language];
  const matching = catalog.filter(
    (project) =>
      (kind === 'all' || project.kind === kind) &&
      `${project.name.ar} ${project.name.en} ${project.url}`
        .toLocaleLowerCase()
        .includes(deferredQuery),
  );
  const visible =
    expanded || deferredQuery || kind !== 'all'
      ? matching
      : matching.slice(0, 6);

  return (
    <section
      className="client-portfolio section-space"
      id="work"
      aria-labelledby="client-work-heading"
    >
      <div className="container">
        <div className="section-heading">
          <div>
            <p className="section-kicker">{t.kicker}</p>
            <h2 id="client-work-heading">
              {t.title}
              <br />
              <span>{t.accent}</span>
            </h2>
          </div>
          <p className="section-description">{t.description}</p>
        </div>
        <div className="portfolio-toolbar">
          <div
            className="work-filters"
            aria-label={language === 'ar' ? 'نوع المشروع' : 'Project type'}
          >
            {kinds.map((value) => (
              <button
                type="button"
                key={value}
                className={kind === value ? 'active' : ''}
                aria-pressed={kind === value}
                onClick={() => setKind(value)}
              >
                {t[value]}
                {kind === value && <span className="filter-dot" />}
              </button>
            ))}
          </div>
          <label className="portfolio-search">
            <span className="sr-only">{t.search}</span>
            <svg
              className="icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="m16 16 5 5" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t.placeholder}
              maxLength={120}
            />
          </label>
        </div>
        <div className="portfolio-results" aria-live="polite">
          <span>
            {matching.length} {t.count}
          </span>
        </div>
        <div className="client-projects" key={`${kind}-${deferredQuery}`}>
          {visible.map((project, index) => (
            <article
              className={`client-project client-project-tone-${index % 4}`}
              key={project.id}
            >
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="client-project-link"
                aria-label={`${t.visit}: ${project.name[language]}`}
              >
                <div className="client-project-visual" aria-hidden="true">
                  <div className="browser-bar">
                    <span />
                    <span />
                    <span />
                    <small dir="ltr">{new URL(project.url).hostname}</small>
                  </div>
                  <div className="client-project-poster">
                    <span className="project-poster-index" dir="ltr">
                      UNIQUE / DIGITAL EXPERIENCES
                    </span>
                    <span className="project-monogram" dir="ltr">
                      {project.name.en
                        .replace(/[^A-Za-z0-9]/g, '')
                        .slice(0, 2)
                        .toUpperCase()}
                    </span>
                    <span className="project-poster-name">
                      {project.name[language]}
                    </span>
                    <span className="poster-orbit" />
                    <Icon name="star" />
                  </div>
                  <span className="project-launch">
                    <Icon />
                  </span>
                </div>
                <div className="client-project-caption">
                  <div>
                    <span className="work-category">
                      {project.kind === 'seo'
                        ? t.seo
                        : project.kind === 'website'
                          ? t.website
                          : t.store}
                      {project.archived && (
                        <span className="archived-label"> · {t.archived}</span>
                      )}
                    </span>
                    <h3>{project.name[language]}</h3>
                  </div>
                  <span className="client-visit">
                    {t.visit}
                    <Icon />
                  </span>
                </div>
              </a>
            </article>
          ))}
        </div>
        {matching.length === 0 && (
          <p className="portfolio-empty" role="status">
            {t.empty}
          </p>
        )}
        {!deferredQuery && kind === 'all' && matching.length > 6 && (
          <button
            className="portfolio-more button"
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded ? t.fewer : t.more}
            <span dir="ltr">{expanded ? '−' : `+${matching.length - 6}`}</span>
          </button>
        )}
        <p className="work-note">
          <span />
          {t.note}
        </p>
      </div>
    </section>
  );
}
