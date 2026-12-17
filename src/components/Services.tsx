import { categoryLabels, copy, services } from '../content';
import type { Language, ServiceId } from '../types';
import { Icon } from './Icon';
import { useScrollStory } from '../motion/useScrollStory';

function ServiceArt({ id }: { id: ServiceId }) {
  if (id === 'branding')
    return (
      <div className="service-art identity-art" aria-hidden="true">
        <div className="identity-sheet">
          <img src="/assets/symbol.webp" width="80" height="67" alt="" />
          <span>
            MADE TO
            <br />
            STAND OUT.
          </span>
        </div>
        <div className="identity-card">
          <img src="/assets/wordmark.webp" width="104" height="30" alt="" />
          <div>
            <i />
            <i />
            <i />
          </div>
        </div>
        <span className="art-micro">01 / VISUAL IDENTITY SYSTEM</span>
      </div>
    );
  if (id === 'social')
    return (
      <div className="service-art social-art" aria-hidden="true">
        <div className="social-post">
          <img src="/assets/social-03.webp" width="150" height="150" alt="" />
        </div>
        <div className="social-post">
          <img src="/assets/social-02.webp" width="150" height="150" alt="" />
        </div>
        <span className="social-label">STOP THE SCROLL. ↗</span>
        <span className="art-micro">02 / SOCIAL-FIRST THINKING</span>
      </div>
    );
  return (
    <div className="service-art motion-art" aria-hidden="true">
      <span className="motion-ring ring-one" />
      <span className="motion-ring ring-two" />
      <span className="motion-ring ring-three" />
      <div className="motion-play">
        <Icon name="play" />
      </div>
      <span className="motion-label">IDEAS IN MOTION</span>
      <span className="motion-timeline">
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="art-micro">03 / EVERY FRAME, A FEELING</span>
    </div>
  );
}

export function Services({
  language,
  onSelect,
}: {
  language: Language;
  onSelect: (id: ServiceId) => void;
}) {
  const t = copy[language];
  const { sectionRef, viewportRef, enabled, active, navigate } = useScrollStory(services.length);
  return (
    <section
      className="services-section section-space"
      id="services"
      aria-labelledby="services-heading"
      ref={sectionRef}
      data-scroll-story={enabled}
    >
      <div className="container service-viewport" ref={viewportRef}>
        <div className="section-heading">
          <div>
            <p className="section-kicker">{t.serviceKicker}</p>
            <h2 id="services-heading">
              {t.serviceHeading}
              <br />
              <span>{t.serviceAccent}</span>
            </h2>
          </div>
          <p className="section-description">{t.serviceBody}</p>
        </div>
        <div className="services-grid">
          {services.map((service, index) => (
            <article className="service-card" key={service.id} data-story-panel style={{ zIndex: services.length - index }} inert={enabled && active !== index} aria-hidden={enabled && active !== index ? true : undefined}>
              <div className="service-art-scene" data-motion-scene>
                <ServiceArt id={service.id} />
              </div>
              <div className="service-content">
                <div className="service-meta">
                  <span>{categoryLabels[service.id][language]}</span>
                  <span dir="ltr">0{index + 1}</span>
                </div>
                <h3>{service.title[language]}</h3>
                <p>{service.description[language]}</p>
                <div className="service-tags">
                  {service.tags[language].map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
                <a
                  href="#contact"
                  className="service-link"
                  onClick={() => onSelect(service.id)}
                >
                  <span>{t.discoverService}</span>
                  <Icon />
                </a>
              </div>
            </article>
          ))}
        </div>
        {enabled && <div className="service-story-controls">
          <div className="story-stops" role="group" aria-label={language === 'ar' ? 'مشاهد الخدمات' : 'Service scenes'}>
            {services.map((service, index) => <button type="button" key={service.id} aria-pressed={active === index} onClick={() => navigate(index)}><span>0{index + 1}</span><span>{categoryLabels[service.id][language]}</span></button>)}
          </div>
          <a className="text-link" href="#work">{t.explore}<Icon name="down" /></a>
        </div>}
      </div>
    </section>
  );
}
