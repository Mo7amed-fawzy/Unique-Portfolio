import { useEffect, useRef, useState } from 'react';
import { copy } from '../content';
import type { Language } from '../types';
import { Brand } from './Brand';
import { Icon } from './Icon';
import { ThemeToggle } from './ThemeToggle';

interface HeaderProps {
  language: Language;
  onLanguageChange: () => void;
  motionPaused: boolean;
  reducedMotion: boolean;
  onMotionChange: () => void;
}

export function Header({
  language,
  onLanguageChange,
  motionPaused,
  reducedMotion,
  onMotionChange,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const t = copy[language];
  const ids = ['home', 'about', 'services', 'work'];

  useEffect(() => {
    let previousY = window.scrollY;
    let direction = 0;
    let distance = 0;
    let frame = 0;

    function update() {
      frame = 0;
      const currentY = Math.max(
        0,
        Math.min(
          window.scrollY,
          document.documentElement.scrollHeight - window.innerHeight,
        ),
      );
      const delta = currentY - previousY;
      previousY = currentY;
      const nextDirection = Math.sign(delta);
      if (nextDirection !== direction) distance = 0;
      direction = nextDirection;
      distance += delta;

      if (currentY <= (headerRef.current?.offsetHeight ?? 96) || menuOpen) {
        setHidden(false);
      } else if (Math.abs(distance) >= 8) {
        setHidden(direction > 0);
        distance = 0;
      }
    }

    function onScroll() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.cancelAnimationFrame(frame);
    };
  }, [menuOpen]);

  return (
    <header
      ref={headerRef}
      className="header"
      data-hidden={hidden && !menuOpen}
      data-motion-paused={motionPaused}
      onFocusCapture={() => setHidden(false)}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          setMenuOpen(false);
          headerRef.current
            ?.querySelector<HTMLButtonElement>('.menu-toggle')
            ?.focus();
        }
      }}
    >
      <div className="header-inner container">
        <a className="brand-link" href="#home" aria-label="UNIQUE">
          <Brand />
        </a>
        <nav
          className="desktop-nav"
          aria-label={
            language === 'ar' ? 'القائمة الرئيسية' : 'Main navigation'
          }
        >
          {t.nav.map((label, index) => (
            <a
              key={ids[index]}
              href={`#${ids[index]}`}
              className={index === 0 ? 'home-link' : ''}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <ThemeToggle language={language} />
          <button
            className="motion-toggle"
            type="button"
            onClick={onMotionChange}
            disabled={reducedMotion}
            aria-pressed={motionPaused}
            aria-label={
              reducedMotion
                ? language === 'ar'
                  ? 'تقليل الحركة مفعّل من إعدادات الجهاز'
                  : 'Reduced motion enabled in device settings'
                : motionPaused
                  ? language === 'ar'
                    ? 'تشغيل حركة الموقع'
                    : 'Play site animations'
                  : language === 'ar'
                    ? 'إيقاف حركة الموقع'
                    : 'Pause site animations'
            }
            title={
              language === 'ar'
                ? 'التحكم في حركة الموقع'
                : 'Site motion control'
            }
          >
            <Icon name={motionPaused ? 'play' : 'pause'} />
          </button>
          <button
            className="language-switch"
            onClick={onLanguageChange}
            aria-label={
              language === 'ar' ? 'Switch to English' : 'التبديل للعربية'
            }
          >
            <span aria-hidden="true">◎</span>
            {language === 'ar' ? 'EN' : 'عربي'}
          </button>
          <a className="button button-purple header-cta" href="#contact">
            {t.start}
            <Icon />
          </a>
          <button
            className="menu-toggle"
            aria-label={menuOpen ? t.closeMenu : t.openMenu}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} />
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav
          className="mobile-nav"
          id="mobile-nav"
          aria-label={language === 'ar' ? 'قائمة الهاتف' : 'Mobile navigation'}
        >
          {t.nav.map((label, index) => (
            <a
              href={`#${ids[index]}`}
              key={ids[index]}
              onClick={() => setMenuOpen(false)}
            >
              {label}
              <Icon />
            </a>
          ))}
          <a href="#contact" onClick={() => setMenuOpen(false)}>
            {t.start}
            <Icon />
          </a>
        </nav>
      )}
    </header>
  );
}
