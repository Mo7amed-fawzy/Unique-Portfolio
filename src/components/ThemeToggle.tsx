'use client';

import { useLayoutEffect, useSyncExternalStore } from 'react';
import type { Language } from '../types';
import { Icon } from './Icon';

type Theme = 'light' | 'dark';

function getTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

function getServerTheme(): Theme {
  return 'light';
}

function subscribe(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key !== 'unique-theme' && event.key !== null) return;
    document.documentElement.dataset.theme =
      event.newValue === 'dark' ? 'dark' : 'light';
    onChange();
  }

  window.addEventListener('unique-theme-change', onChange);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener('unique-theme-change', onChange);
    window.removeEventListener('storage', onStorage);
  };
}

export function ThemeToggle({ language }: { language: Language }) {
  const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme);
  useLayoutEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem('unique-theme');
      document.documentElement.dataset.theme =
        savedTheme === 'dark' ? 'dark' : 'light';
      window.dispatchEvent(new Event('unique-theme-change'));
    } catch {}
  }, [language]);

  const label = language === 'ar' ? 'الثيم الداكن' : 'Dark theme';
  const title =
    theme === 'dark'
      ? language === 'ar'
        ? 'تفعيل الثيم الفاتح'
        : 'Switch to light theme'
      : language === 'ar'
        ? 'تفعيل الثيم الداكن'
        : 'Switch to dark theme';

  function toggleTheme() {
    const nextTheme = getTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = nextTheme;
    try {
      window.localStorage.setItem('unique-theme', nextTheme);
    } catch {}
    window.dispatchEvent(new Event('unique-theme-change'));
  }

  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label={label}
      aria-pressed={theme === 'dark'}
      title={title}
      onClick={toggleTheme}
    >
      <Icon name="sun" className="theme-sun" />
      <Icon name="moon" className="theme-moon" />
    </button>
  );
}
