import { copy } from '../content';
import { useScrollStory } from '../motion/useScrollStory';
import type { Language } from '../types';
import { Icon } from './Icon';

const scenes = {
  ar: [
    { word: 'IMAGINE', title: 'شغف يقودنا.', accent: 'وفكرة تبدأ معك.', body: 'كل علامة عندها حكاية تستحق تتشاف. نسمع، نكتشف، ونفتح للفكرة مساحة أكبر من المألوف.' },
    { word: 'CREATE', title: 'دقة في التفاصيل.', accent: 'شخصية في كل خط.', body: 'من اللون والخط، للصورة والحركة. نبني عناصر بتتكلم لغة واحدة، وتعبّر عن علامتك في كل ظهور.' },
    { word: 'STAND OUT', title: 'فكر خارج القالب.', accent: 'وأثر يفضل في الذاكرة.', body: 'نحوّل الأفكار لهويات وتجارب لها حضور. مختلفة في شكلها، واضحة في معناها، وتشبه طموحك.' },
  ],
  en: [
    { word: 'IMAGINE', title: 'Led by passion.', accent: 'Inspired by you.', body: 'Every brand has a story worth seeing. We listen, explore, and give your idea room to become something extraordinary.' },
    { word: 'CREATE', title: 'Obsessed with detail.', accent: 'Character in every line.', body: 'Colour, type, imagery, and motion. We craft a connected visual language that feels like your brand at every touchpoint.' },
    { word: 'STAND OUT', title: 'Beyond the expected.', accent: 'Made to stay with you.', body: 'We turn ideas into identities and experiences with presence. Distinctive in form, clear in purpose, and true to your ambition.' },
  ],
};

export function AboutJourney({ language }: { language: Language }) {
  const { sectionRef, viewportRef, enabled, active, navigate } = useScrollStory(3);
  const t = copy[language];

  return (
    <section className="about-journey" id="about" ref={sectionRef} data-scroll-story={enabled} aria-labelledby="about-heading">
      <div className="story-viewport" ref={viewportRef}>
        <div className="journey-world" aria-hidden="true">
          <div className="journey-grid" />
          <div className="journey-halo" />
          <div className="journey-orbit orbit-a" />
          <div className="journey-orbit orbit-b" />
          <div className="journey-orbit orbit-c" />
        </div>
        <h2 id="about-heading" className="sr-only">{t.intro} {t.introAccent}</h2>
        <div className="journey-panels container">
          {scenes[language].map((scene, index) => (
            <article className={`journey-panel journey-panel-${index}`} key={scene.word} data-story-panel inert={enabled && active !== index} aria-hidden={enabled && active !== index ? true : undefined}>
              <span className="journey-ghost" dir="ltr" aria-hidden="true">{scene.word}</span>
              <div className="journey-emblem" aria-hidden="true">
                <span className="emblem-ring" /><span className="emblem-ring emblem-ring-two" />
                <img src="/assets/symbol.webp" alt="" width="244" height="203" />
                <span className="emblem-caption" dir="ltr">0{index + 1} / {scene.word}</span>
              </div>
              <div className="journey-copy">
                <p className="section-kicker">{index === 0 ? t.aboutKicker : `0${index + 1} / ${t.aboutWords[index]}`}</p>
                <h3>{scene.title}<br /><span>{scene.accent}</span></h3>
                <p>{scene.body}</p>
                {index === 2 && <a className="text-link" href="#services">{language === 'ar' ? 'شوف اللي نقدر نصنعه' : 'Discover what we create'}<Icon /></a>}
              </div>
            </article>
          ))}
        </div>
        {enabled && <div className="story-controls container">
          <span className="story-counter" dir="ltr">0{active + 1} <span>/ 03</span></span>
          <div className="story-stops" role="group" aria-label={language === 'ar' ? 'مشاهد قصة يونيك' : 'Our story scenes'}>
            {t.aboutWords.map((word, index) => <button type="button" key={word} aria-pressed={active === index} onClick={() => navigate(index)}><span>0{index + 1}</span><span>{word}</span></button>)}
          </div>
          <a className="story-skip" href="#services">{language === 'ar' ? 'الخدمات' : 'Services'}<Icon name="down" /></a>
        </div>}
      </div>
    </section>
  );
}
