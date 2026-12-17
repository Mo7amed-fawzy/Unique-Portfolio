import { useEffect, useRef, useState } from 'react';
import type { Language } from '../types';
import { Icon } from './Icon';

interface PresentationNavigationProps {
  language: Language;
  paused: boolean;
}

const chapters = [
  { id: 'home', ar: 'البداية', en: 'Introduction' },
  { id: 'about', ar: 'عالم يونيك', en: 'Our mindset' },
  { id: 'services', ar: 'ما نصنعه', en: 'What we do' },
  { id: 'work', ar: 'أعمالنا', en: 'Selected work' },
  { id: 'clients', ar: 'شركاء الرحلة', en: 'Our clients' },
  { id: 'process', ar: 'رحلة الفكرة', en: 'Our process' },
  { id: 'faq', ar: 'أسئلة وأجوبة', en: 'Your questions' },
  { id: 'contact', ar: 'نبدأ حكايتك', en: 'Your next chapter' },
] as const;

export function PresentationNavigation({ language, paused }: PresentationNavigationProps) {
  const [active, setActive] = useState(0);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = navRef.current?.closest<HTMLElement>('.motion-site');
    const main = document.getElementById('main');
    const sections = chapters.map(({ id }) => document.getElementById(id));
    let frame = 0;

    function update() {
      frame = 0;
      const offset = window.innerHeight * 0.4;
      let current = 0;
      sections.forEach((section, index) => {
        if (section && section.getBoundingClientRect().top <= offset) current = index;
      });
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) current = chapters.length - 1;
      setActive(current);
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      root?.style.setProperty('--journey-progress', String(distance > 0 ? window.scrollY / distance : 0));
      root?.style.setProperty('--hero-travel', paused ? '0px' : `${Math.min(window.scrollY * 0.16, window.innerHeight * 0.16)}px`);
    }

    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    update();
    const observer = new ResizeObserver(scheduleUpdate);
    if (main) observer.observe(main);
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      cancelAnimationFrame(frame);
      root?.style.removeProperty('--journey-progress');
      root?.style.removeProperty('--hero-travel');
    };
  }, [paused]);

  const previous = chapters[Math.max(0, active - 1)];
  const next = chapters[(active + 1) % chapters.length];

  return (
    <nav className="presentation-nav" ref={navRef} aria-label={language === 'ar' ? 'التنقل بين مشاهد العرض' : 'Presentation chapters'}>
      <a className="chapter-arrow chapter-previous" href={`#${previous.id}`} aria-label={language === 'ar' ? `المشهد السابق: ${previous.ar}` : `Previous chapter: ${previous.en}`} aria-disabled={active === 0} tabIndex={active === 0 ? -1 : undefined}><Icon name="down" /></a>
      <span className="chapter-current"><span className="chapter-count" dir="ltr">0{active + 1}<span> / 0{chapters.length}</span></span><span>{chapters[active][language]}</span></span>
      <a className="chapter-arrow chapter-next" href={`#${next.id}`} aria-label={language === 'ar' ? `المشهد التالي: ${next.ar}` : `Next chapter: ${next.en}`}><Icon name="down" /></a>
    </nav>
  );
}
