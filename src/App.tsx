'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Brand } from './components/Brand';
import { Contact } from './components/Contact';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Icon } from './components/Icon';
import { Services } from './components/Services';
import { Clients } from './components/Clients';
import { ClientPortfolio } from './components/ClientPortfolio';
import { MotionExperience } from './motion/MotionExperience';
import { useReducedMotion } from './motion/useReducedMotion';
import { copy } from './content';
import type { ContactServiceId, Language } from './types';

export function App({ language }: { language: Language }) {
  const router = useRouter();
  const [service, setService] = useState<ContactServiceId>('branding');
  const [motionPaused, setMotionPaused] = useState(false);
  const reducedMotion = useReducedMotion();
  const t = copy[language];

  return (
    <MotionExperience paused={motionPaused || reducedMotion}>
      <a className="skip-link" href="#main">
        {t.skip}
      </a>
      <Header
        language={language}
        motionPaused={motionPaused || reducedMotion}
        reducedMotion={reducedMotion}
        onMotionChange={() => setMotionPaused((value) => !value)}
        onLanguageChange={() =>
          router.push(language === 'ar' ? '/en' : '/ar', { scroll: false })
        }
      />
      <main id="main">
        <Hero language={language} />
        <div
          className="manifesto-strip"
          data-motion-scene
          dir="ltr"
          aria-label="Stand out. Stay unique. Create with purpose."
        >
          <div className="manifesto-track">
            <div className="manifesto-group">
              <span>STAND OUT.</span>
              <Icon name="star" />
              <span className="outlined-text">STAY UNIQUE.</span>
              <Icon name="star" />
              <span>CREATE WITH PURPOSE.</span>
              <Icon name="star" />
            </div>
            <div className="manifesto-group" aria-hidden="true">
              <span>STAND OUT.</span>
              <Icon name="star" />
              <span className="outlined-text">STAY UNIQUE.</span>
              <Icon name="star" />
              <span>CREATE WITH PURPOSE.</span>
              <Icon name="star" />
            </div>
          </div>
        </div>
        <section
          className="about-section section-space"
          id="about"
          aria-labelledby="about-heading"
        >
          <div className="container about-grid">
            <div className="about-visual" data-motion-scene>
              <div className="about-visual-top">
                <span dir="ltr">THE UNIQUE MINDSET</span>
                <Icon name="star" />
              </div>
              <div className="about-symbol">
                <img
                  src="/assets/symbol.webp"
                  alt=""
                  width="244"
                  height="203"
                />
                <div className="about-orbit" />
              </div>
              <div className="about-visual-bottom">
                <span dir="ltr">
                  A LITTLE DIFFERENT.
                  <br />A LOT MORE YOU.
                </span>
                <span className="about-small-logo">®</span>
              </div>
            </div>
            <div className="about-copy">
              <p className="section-kicker">{t.aboutKicker}</p>
              <h2 id="about-heading">
                {t.intro}
                <br />
                <span>{t.introAccent}</span>
              </h2>
              <p>{t.introBody}</p>
              <div className="about-values">
                {t.aboutWords.map((word, index) => (
                  <span key={word}>
                    <span className="value-number" dir="ltr">
                      0{index + 1}
                    </span>
                    {word}
                  </span>
                ))}
              </div>
              <a className="text-link dark-link" href="#services">
                {t.about}
                <Icon />
              </a>
            </div>
          </div>
        </section>
        <Services language={language} onSelect={setService} />
        <ClientPortfolio language={language} />
        <Clients language={language} />
        <section
          className="process-section section-space"
          id="process"
          aria-labelledby="process-heading"
        >
          <div className="container">
            <div className="section-heading">
              <div>
                <p className="section-kicker">{t.processKicker}</p>
                <h2 id="process-heading">
                  {t.processHeading}
                  <br />
                  <span>{t.processAccent}</span>
                </h2>
              </div>
              <p className="section-description">{t.processDescription}</p>
            </div>
            <div className="process-grid">
              {t.process.map(([title, body], index) => (
                <article className="process-step" key={index}>
                  <div className="process-number">
                    <span dir="ltr">0{index + 1}</span>
                    <Icon name={index === 3 ? 'star' : 'arrow'} />
                  </div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section
          className="faq-section section-space"
          id="faq"
          aria-labelledby="faq-heading"
        >
          <div className="container faq-grid">
            <div>
              <p className="section-kicker">{t.faqKicker}</p>
              <h2 id="faq-heading">{t.faqHeading}</h2>
              <span className="faq-spark" aria-hidden="true">
                ✳
              </span>
            </div>
            <div className="faq-list">
              {t.faqs.map(([question, answer], index) => (
                <details key={index} name="unique-faq">
                  <summary>
                    {question}
                    <span className="faq-plus" aria-hidden="true">
                      +
                    </span>
                  </summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
        <Contact
          language={language}
          service={service}
          onServiceChange={setService}
        />
      </main>
      <footer className="footer">
        <div className="container">
          <div className="footer-top">
            <a href="#home" aria-label="UNIQUE">
              <Brand />
            </a>
            <p>{t.footer}</p>
            <a className="back-top" href="#home">
              {t.backTop}
              <Icon name="down" />
            </a>
          </div>
          <div className="footer-word" dir="ltr" aria-hidden="true">
            UNIQUE<span>®</span>
          </div>
          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} UNIQUE. {t.rights}
            </span>
            <span dir="ltr">STAND OUT. STAY UNIQUE.</span>
            <span className="footer-made" dir="ltr">
              CRAFTED WITH PASSION <Icon name="star" />
            </span>
          </div>
        </div>
      </footer>
    </MotionExperience>
  );
}
