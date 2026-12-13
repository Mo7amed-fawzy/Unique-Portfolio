import { copy } from '../content';
import type { Language } from '../types';
import { Icon } from './Icon';

export function Hero({ language }: { language: Language }) {
  const t = copy[language];
  return (
    <section
      className="hero"
      id="home"
      aria-labelledby="hero-heading"
      data-motion-scene
    >
      <div className="hero-grid" aria-hidden="true" />
      <div className="container hero-inner">
        <div className="hero-copy">
          <p className="eyebrow hero-eyebrow">
            <span className="small-spark">✳</span>
            {t.eyebrow}
          </p>
          <h1 id="hero-heading">
            {t.heroLines[0]}
            <br />
            {t.heroLines[1]}{' '}
            <span>
              {t.heroLines[2]}
              <svg viewBox="0 0 440 20" aria-hidden="true">
                <path d="M5 14C100 0 300 0 435 11" />
              </svg>
            </span>
          </h1>
          <p className="hero-description">{t.heroDescription}</p>
          <div className="hero-buttons">
            <a className="button button-white" href="#contact">
              {t.heroCta}
              <Icon />
            </a>
            <a className="text-link" href="#work">
              {t.explore}
              <span className="mini-circle">
                <Icon name="down" />
              </span>
            </a>
          </div>
          <div className="hero-signoff">
            <span className="signature-line" />
            <p dir="ltr">
              STAND OUT.
              <br />
              <strong>STAY UNIQUE.</strong>
            </p>
          </div>
        </div>
        <div className="hero-art">
          <div className="art-orbit orbit-one" aria-hidden="true" />
          <div className="art-orbit orbit-two" aria-hidden="true" />
          <div className="art-topline" dir="ltr">
            <span>UNIQUE® CREATIVE UNIVERSE</span>
            <span>01 — ∞</span>
          </div>
          <div className="camera-rig">
            <div className="art-frame">
              <img
                className="hero-character"
                src="/assets/hero.webp"
                alt={
                  language === 'ar'
                    ? 'كاركتر يونيك المستقبلي بألوان الهوية البنفسجية والزرقاء'
                    : 'The futuristic UNIQUE character in purple and blue brand colours'
                }
                width="1800"
                height="1005"
                fetchPriority="high"
              />
              <div className="art-frame-bottom">
                <span>
                  BEYOND
                  <br />
                  ORDINARY.
                </span>
                <Icon name="star" />
              </div>
            </div>
          </div>
          <div className="art-sticker sticker-top">
            <Icon name="star" />
            <span>{t.artNote}</span>
            <span className="sticker-dot" />
          </div>
          <div className="art-sticker sticker-bottom">
            <span className="wire-orb" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <div>
              <small>CREATIVE THINKING</small>
              <span>{t.artTag}</span>
            </div>
            <Icon />
          </div>
          <span className="art-cross cross-one" aria-hidden="true">
            +
          </span>
          <span className="art-cross cross-two" aria-hidden="true">
            +
          </span>
          <div className="art-bottomline">
            <span>{t.artLabel}</span>
            <span dir="ltr">DESIGNED TO BE DIFFERENT ↗</span>
          </div>
        </div>
      </div>
      <div className="hero-bottom container">
        <span className="hero-bottom-caption" dir="ltr">
          INDEPENDENT MINDS. DISTINCTIVE DESIGN.
        </span>
        <a href="#about">
          {t.scroll}
          <Icon name="down" />
        </a>
        <span className="hero-bottom-index" dir="ltr">
          CREATIVITY, WITHOUT LIMITS.
        </span>
      </div>
    </section>
  );
}
