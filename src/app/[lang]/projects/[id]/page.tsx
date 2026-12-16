import type { Metadata } from 'next';
import { ViewTransition } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { allProjects, projectCategoryLabels } from '../../../../portfolio';
import { Brand } from '../../../../components/Brand';
import { Icon } from '../../../../components/Icon';
import { PortfolioImage } from '../../../../components/PortfolioImage';
import { ThemeToggle } from '../../../../components/ThemeToggle';
import { PageTransition } from '../../../../motion/PageTransition';

interface ProjectPageProps {
  params: Promise<{ lang: string; id: string }>;
}

export function generateStaticParams() {
  return allProjects.map((project) => ({ id: project.id }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { lang, id } = await params;
  const language = lang === 'ar' ? 'ar' : 'en';
  const project = allProjects.find((item) => item.id === id);
  if (!project) notFound();
  return {
    title: `${project.title[language]} — UNIQUE`,
    description: project.description[language],
    alternates: { languages: { ar: `/ar/projects/${id}`, en: `/en/projects/${id}` } },
    openGraph: { title: `${project.title[language]} — UNIQUE`, description: project.description[language], images: [{ url: project.image.src, width: project.image.width, height: project.image.height }] },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { lang, id } = await params;
  if (lang !== 'ar' && lang !== 'en') notFound();
  const project = allProjects.find((item) => item.id === id);
  if (!project) notFound();
  const arabic = lang === 'ar';
  const back = arabic ? 'العودة للأعمال' : 'Back to projects';
  const home = `/${lang}#${project.category === 'branding' ? 'brand-lab' : 'work'}`;

  return (
    <PageTransition>
    <div className="project-page">
      <a className="skip-link" href="#project-main">{arabic ? 'انتقل إلى المحتوى' : 'Skip to content'}</a>
      <header className="profile-header">
        <div className="container">
          <Link href={`/${lang}`} transitionTypes={['project-return']} aria-label={arabic ? 'يونيك — الرئيسية' : 'UNIQUE — Home'}><Brand /></Link>
          <nav aria-label={arabic ? 'تنقل المشروع' : 'Project navigation'}>
            <Link href={home} transitionTypes={['project-return']} className="profile-back">{back}<Icon /></Link>
            <Link href={`/${arabic ? 'en' : 'ar'}/projects/${id}`} className="profile-language" hrefLang={arabic ? 'en' : 'ar'} aria-label={arabic ? 'Switch to English' : 'التبديل للعربية'}>{arabic ? 'EN' : 'عربي'}</Link>
            <ThemeToggle language={lang} />
          </nav>
        </div>
      </header>
      <main className={`project-profile ${project.category === 'branding' ? 'brand-profile' : 'digital-profile'}`} id="project-main">
        <div className="container">
          <div className="profile-intro">
            <p className="section-kicker">UNIQUE / {arabic ? 'بروفايل المشروع' : 'PROJECT PROFILE'}</p>
            <div className="profile-heading"><h1>{project.title[lang]}</h1><span className="profile-category">{projectCategoryLabels[project.category][lang]}</span></div>
            <p className="profile-description">{project.description[lang]}</p>
            <div className="profile-actions">
              <a href="#project-gallery" className="button button-purple">{arabic ? 'استعرض صور المشروع' : 'Explore the gallery'}<Icon name="down" /></a>
              {project.url && <a href={project.url} className="profile-visit" target="_blank" rel="noopener noreferrer">{arabic ? 'زيارة الموقع' : 'Visit website'}<Icon /></a>}
            </div>
          </div>
          <section className="profile-gallery-section" id="project-gallery" aria-labelledby="gallery-heading">
            <div className="profile-gallery-heading"><h2 id="gallery-heading">{arabic ? 'المشروع في صور' : 'A closer look'}</h2><span>{project.gallery.length} {arabic ? 'صور' : 'images'}</span></div>
            <div className="profile-gallery">
              {project.gallery.map((image, index) => (
                <figure key={image.src} className={`profile-figure profile-figure-${image.kind} ${image.height > image.width * 1.3 ? 'profile-figure-portrait' : ''}`}>
                  <ViewTransition name={index === 0 ? `project-cover-${project.id}` : undefined} share="project-cover" default="none">
                  <a className={`profile-image asset-surface-${image.surface}`} href={image.src} target="_blank" rel="noopener noreferrer" aria-label={`${arabic ? 'افتح الصورة بالحجم الكامل' : 'Open full-size image'}: ${image.label[lang]}`}>
                    <PortfolioImage image={image} title={project.title[lang]} language={lang} sizes={index === 0 ? '(max-width: 760px) 92vw, 1100px' : '(max-width: 760px) 92vw, 550px'} eager={index === 0} />
                    <span className="profile-image-open"><Icon /></span>
                  </a>
                  </ViewTransition>
                  <figcaption><span>{image.label[lang]}</span><span dir="ltr">{String(index + 1).padStart(2, '0')}</span></figcaption>
                </figure>
              ))}
            </div>
          </section>
          <div className="profile-footer">
            <div><p className="section-kicker">{arabic ? 'الفكرة الجاية تبدأ معك' : 'THE NEXT IDEA STARTS WITH YOU'}</p><h2>{arabic ? 'نصنع لمشروعك بصمته؟' : 'Let’s make your mark.'}</h2></div>
            <Link href={`/${lang}#contact`} transitionTypes={['project-return']} className="button button-purple">{arabic ? 'احكِ لنا فكرتك' : 'Tell us your idea'}<Icon /></Link>
            <Link href={home} transitionTypes={['project-return']} className="profile-back">{back}<Icon /></Link>
          </div>
        </div>
      </main>
    </div>
    </PageTransition>
  );
}
