import { copy } from '../content';
import type { Language } from '../types';
import { Icon } from './Icon';

export function Hero({ language }: { language: Language }) {
  const t = copy[language];

  return (
    <section className="hero" id="home" aria-labelledby="hero-heading" data-motion-scene>
      <div className="hero-word" dir="ltr" aria-hidden="true"><span>{Array.from('UNIQUE').map((letter, index) => <i className="hero-letter" key={index} style={{ animationDelay: `${180 + index * 90}ms` }}>{letter}</i>)}</span></div>
      <div className="hero-art" aria-hidden="true">
        <div className="hero-depth"><div className="camera-rig">
          <img className="hero-character" src="/assets/hero-character.webp" alt="" width="1199" height="1312" fetchPriority="high" />
        </div></div>
      </div>
      <div className="hero-scene-label" dir="ltr" aria-hidden="true">
        <span>UNIQUE® CREATIVE UNIVERSE</span>
        <span>01 / THE INTRODUCTION</span>
      </div>
      <div className="container hero-inner">
        <div className="hero-copy">
          <p className="eyebrow hero-eyebrow"><Icon name="star" />{t.eyebrow}</p>
          <h1 id="hero-heading">{t.heroLines[0]}<br />{' '}{t.heroLines[1]} <span>{t.heroLines[2]}</span></h1>
          <p className="hero-description">{t.heroDescription}</p>
          <a className="text-link hero-explore" href="#about">{t.scroll}<Icon name="down" /></a>
        </div>
        <a className="button button-white hero-start" href="#contact">
          <span>{t.heroCta}</span>
          <span className="hero-start-icon"><Icon /></span>
        </a>
      </div>
    </section>
  );
}
