import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useReducedMotion } from './useReducedMotion';

const viewportQuery = '(min-height: 650px)';
const clamp = (value: number) => Math.min(1, Math.max(0, value));

function subscribe(callback: () => void) {
  const query = window.matchMedia(viewportQuery);
  query.addEventListener('change', callback);
  return () => query.removeEventListener('change', callback);
}

function getSnapshot() {
  return window.matchMedia(viewportQuery).matches;
}

export function useScrollStory(count: number) {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const tallViewport = useSyncExternalStore(subscribe, getSnapshot, () => false);
  const enabled = tallViewport && !reducedMotion;
  const [active, setActive] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    if (!section || !viewport || !enabled) return;
    const panels = Array.from(section.querySelectorAll<HTMLElement>('[data-story-panel]'));
    let frame = 0;
    let previousTime = 0;
    let target = 0;
    let position = 0;
    let current = -1;

    function paint(time: number) {
      frame = 0;
      const elapsed = previousTime ? Math.min(64, time - previousTime) : 64;
      previousTime = time;
      position += (target - position) * (1 - Math.exp(-elapsed / 85));
      if (Math.abs(target - position) < 0.0005) position = target;
      const index = Math.round(position);
      if (index !== current) {
        current = index;
        setActive(index);
      }
      section!.style.setProperty('--story-progress', String(position / (count - 1)));
      panels.forEach((panel, index) => {
        const distance = index - position;
        const magnitude = Math.abs(distance);
        const stacked = section!.classList.contains('services-section');
        panel.style.setProperty('--panel-distance', String(distance));
        panel.style.setProperty('--panel-opacity', String(stacked && distance >= 0 ? 1 : clamp(1 - magnitude * 1.25)));
        panel.style.setProperty('--panel-scale', String(distance >= 0 ? 1 - magnitude * 0.16 : 1 + magnitude * 0.12));
        panel.dataset.visible = String(stacked ? distance > -.9 : magnitude < .9);
      });
      if (position !== target && !document.hidden) frame = requestAnimationFrame(paint);
    }

    function update() {
      const bounds = section!.getBoundingClientRect();
      const distance = bounds.height - viewport!.offsetHeight;
      const next = clamp(-bounds.top / Math.max(1, distance)) * (count - 1);
      target = Math.abs(next - Math.round(next)) < .003 ? Math.round(next) : next;
      if (!frame) frame = requestAnimationFrame(paint);
    }

    const observer = new ResizeObserver(update);
    observer.observe(section);
    observer.observe(viewport);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    document.addEventListener('visibilitychange', update);
    const bounds = section.getBoundingClientRect();
    position = clamp(-bounds.top / Math.max(1, bounds.height - viewport.offsetHeight)) * (count - 1);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      document.removeEventListener('visibilitychange', update);
      cancelAnimationFrame(frame);
      section.style.removeProperty('--story-progress');
      panels.forEach((panel) => {
        for (const name of ['--panel-distance', '--panel-opacity', '--panel-scale']) panel.style.removeProperty(name);
        delete panel.dataset.visible;
      });
    };
  }, [enabled, count]);

  function navigate(index: number) {
    const section = sectionRef.current;
    const viewport = viewportRef.current;
    if (!section || !viewport) return;
    if (!enabled) {
      section.querySelectorAll<HTMLElement>('[data-story-panel]')[index]?.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'center' });
      return;
    }
    const distance = section.offsetHeight - viewport.offsetHeight;
    window.scrollTo({ top: window.scrollY + section.getBoundingClientRect().top + distance * index / (count - 1), behavior: 'smooth' });
  }

  return { sectionRef, viewportRef, enabled, active, navigate };
}
