import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

interface MotionExperienceProps {
  children: ReactNode;
  paused: boolean;
}

const revealSelector = [
  '.section-kicker',
  '.section-heading h2',
  '.section-description',
  '.about-visual',
  '.about-copy > *',
  '.service-card',
  '.client-logo-card',
  '.process-step',
  '.faq-grid > div:first-child',
  '.faq-list details',
  '.contact-copy',
  '.contact-form-wrap',
  '.footer-top',
  '.footer-word',
  '.footer-bottom',
  '.portfolio-toolbar',
  '.client-project',
  '.portfolio-more',
].join(',');

export function MotionExperience({ children, paused }: MotionExperienceProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || paused) return;
    const animations = new Set<Animation>();
    const observed = new WeakSet<Element>();
    const scenes = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target instanceof HTMLElement)
            entry.target.dataset.inView = String(entry.isIntersecting);
        }
      },
      { rootMargin: '80px' },
    );
    const reveals = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting || !(entry.target instanceof HTMLElement))
            continue;
          const element = entry.target;
          if (element.closest('[data-scroll-story="true"]')) continue;
          element.dataset.revealed = 'true';
          if (document.hidden) continue;
          const siblings = element.parentElement
            ? Array.from(element.parentElement.children)
            : [];
          const index = Math.max(0, siblings.indexOf(element));
          const isHeading = element.matches('h2');
          const isCard = element.matches('.client-project, .client-logo-card, .service-card, .process-step');
          const animation = element.animate(
            isHeading
              ? [{ opacity: 0, translate: '0 55px', clipPath: 'inset(0 0 100% 0)' }, { opacity: 1, translate: '0 0', clipPath: 'inset(0 0 -8% 0)' }]
              : isCard
                ? [{ opacity: 0, translate: `0 ${60 + index % 3 * 20}px`, scale: '0.9', rotate: `${index % 2 ? 3 : -3}deg` }, { opacity: 1, translate: '0 0', scale: '1', rotate: '0deg' }]
                : [{ opacity: 0, translate: '0 36px' }, { opacity: 1, translate: '0 0' }],
            {
              duration: isHeading ? 950 : isCard ? 900 : 650,
              delay: Math.min(index % 6, 4) * 85,
              easing: 'cubic-bezier(.16,1,.3,1)',
              fill: 'both',
            },
          );
          animations.add(animation);
          animation.finished
            .then(() => {
              animation.cancel();
              animations.delete(animation);
            })
            .catch(() => {});
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -16px 0px' },
    );
    function observeElements() {
      root!.querySelectorAll<HTMLElement>(revealSelector).forEach((element) => {
        if (observed.has(element) || element.dataset.revealed === 'true')
          return;
        observed.add(element);
        reveals.observe(element);
      });
      root!
        .querySelectorAll('[data-motion-scene]')
        .forEach((element) => scenes.observe(element));
    }
    observeElements();
    const mutations = new MutationObserver(observeElements);
    mutations.observe(root, { childList: true, subtree: true });
    const updateVisibility = () => {
      root.dataset.pageVisible = String(!document.hidden);
      if (document.hidden)
        for (const animation of animations) animation.finish();
    };
    updateVisibility();
    document.addEventListener('visibilitychange', updateVisibility);
    root.dataset.motionReady = 'true';
    return () => {
      scenes.disconnect();
      reveals.disconnect();
      mutations.disconnect();
      document.removeEventListener('visibilitychange', updateVisibility);
      for (const animation of animations) animation.cancel();
      delete root.dataset.motionReady;
      delete root.dataset.pageVisible;
    };
  }, [paused]);

  useEffect(() => {
    const artwork = rootRef.current?.querySelector<HTMLElement>('.hero');
    if (
      paused ||
      !artwork ||
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches
    )
      return;
    let frame = 0;
    let bounds: DOMRect | null = null;
    let x = 0;
    let y = 0;
    function update() {
      frame = 0;
      artwork!.style.setProperty('--camera-x', `${x * 9}px`);
      artwork!.style.setProperty('--camera-y', `${y * 7}px`);
      artwork!.style.setProperty('--camera-pitch', `${-y * 3}deg`);
      artwork!.style.setProperty('--camera-yaw', `${x * 4}deg`);
    }
    function move(event: PointerEvent) {
      bounds ||= artwork!.getBoundingClientRect();
      x = Math.max(
        -1,
        Math.min(1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2),
      );
      y = Math.max(
        -1,
        Math.min(1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2),
      );
      if (!frame) frame = requestAnimationFrame(update);
    }
    function reset() {
      bounds = null;
      x = 0;
      y = 0;
      if (frame) cancelAnimationFrame(frame);
      update();
    }
    artwork.addEventListener('pointermove', move, { passive: true });
    artwork.addEventListener('pointerleave', reset);
    window.addEventListener('resize', reset, { passive: true });
    return () => {
      artwork.removeEventListener('pointermove', move);
      artwork.removeEventListener('pointerleave', reset);
      window.removeEventListener('resize', reset);
      reset();
    };
  }, [paused]);

  return (
    <div
      className="motion-site presentation-site"
      ref={rootRef}
      data-motion={paused ? 'paused' : 'running'}
    >
      <div className="presentation-backdrop" aria-hidden="true"><div className="presentation-glow" /></div>
      {children}
    </div>
  );
}
