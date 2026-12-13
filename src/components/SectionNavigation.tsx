import { useLayoutEffect, useRef } from 'react';
import { copy } from '../content';
import type { Language } from '../types';
import { Icon } from './Icon';

interface SectionNavigationProps {
  language: Language;
  activeSection: string;
  variant: 'desktop' | 'mobile';
  onNavigate?: () => void;
}

const sectionIds = ['home', 'about', 'services', 'work'];

export function SectionNavigation({
  language,
  activeSection,
  variant,
  onNavigate,
}: SectionNavigationProps) {
  const navRef = useRef<HTMLElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const t = copy[language];

  useLayoutEffect(() => {
    const nav = navRef.current;
    const indicator = indicatorRef.current;
    if (!nav || !indicator) return;
    let disposed = false;

    function updateIndicator() {
      if (disposed || !nav || !indicator) return;
      const label = nav.querySelector<HTMLElement>('[aria-current="location"] > span');
      if (!label || !nav.offsetWidth) {
        indicator.dataset.visible = 'false';
        return;
      }
      const bounds = nav.getBoundingClientRect();
      const labelBounds = label.getBoundingClientRect();
      const x = labelBounds.left - bounds.left + labelBounds.width / 2 - 2;
      const y = labelBounds.bottom - bounds.top + 4;
      indicator.style.setProperty('--indicator-x', `${x}px`);
      indicator.style.setProperty('--indicator-y', `${y}px`);
      indicator.dataset.visible = 'true';
    }

    updateIndicator();
    const observer = new ResizeObserver(updateIndicator);
    observer.observe(nav);
    window.addEventListener('resize', updateIndicator);
    void document.fonts.ready.then(updateIndicator);
    return () => {
      disposed = true;
      observer.disconnect();
      window.removeEventListener('resize', updateIndicator);
    };
  }, [activeSection, language, variant]);

  const label = variant === 'mobile'
    ? language === 'ar' ? 'قائمة الهاتف' : 'Mobile navigation'
    : language === 'ar' ? 'القائمة الرئيسية' : 'Main navigation';

  return (
    <nav
      ref={navRef}
      className={variant === 'mobile' ? 'mobile-nav' : 'desktop-nav'}
      id={variant === 'mobile' ? 'mobile-nav' : undefined}
      aria-label={label}
    >
      {t.nav.map((title, index) => (
        <a
          key={sectionIds[index]}
          href={`#${sectionIds[index]}`}
          aria-current={activeSection === sectionIds[index] ? 'location' : undefined}
          onClick={onNavigate}
        >
          <span>{title}</span>
          {variant === 'mobile' && <Icon />}
        </a>
      ))}
      {variant === 'mobile' && (
        <a
          href="#contact"
          onClick={onNavigate}
          aria-current={activeSection === 'contact' ? 'location' : undefined}
        >
          <span>{t.start}</span>
          <Icon />
        </a>
      )}
      <span ref={indicatorRef} className="nav-indicator" aria-hidden="true" />
    </nav>
  );
}
