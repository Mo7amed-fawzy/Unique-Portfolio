import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../motion/useReducedMotion';

interface Particle {
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  vx: number;
  vy: number;
}

export function ParticleWordmark() {
  const ref = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const root = ref.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!root || !canvas || !context || reducedMotion) return;
    let particles: Particle[] = [];
    let frame = 0;
    let visible = false;
    let width = 0;
    let height = 0;
    let previousTime = 0;
    let disposed = false;
    const pointer = { x: 0, y: 0, active: false };

    function paint(time: number) {
      frame = 0;
      if (!visible || document.hidden) return;
      const delta = previousTime ? Math.min(2, (time - previousTime) / 16.67) : 1;
      previousTime = time;
      context!.clearRect(0, 0, width, height);
      context!.fillStyle = '#e8f4ff';
      let moving = false;
      const radius = Math.min(width * .2, 120);
      for (const particle of particles) {
        const dx = particle.x - pointer.x;
        const dy = particle.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        if (pointer.active && distance < radius) {
          const force = (1 - distance / radius) * 2;
          particle.vx += dx / Math.max(1, distance) * force;
          particle.vy += dy / Math.max(1, distance) * force;
        }
        particle.vx = (particle.vx + (particle.homeX - particle.x) * .045 * delta) * Math.pow(.84, delta);
        particle.vy = (particle.vy + (particle.homeY - particle.y) * .045 * delta) * Math.pow(.84, delta);
        particle.x += particle.vx * delta;
        particle.y += particle.vy * delta;
        if (Math.abs(particle.vx) + Math.abs(particle.vy) > .02) moving = true;
        const size = width > 600 ? 3 : 2;
        context!.fillRect(particle.x, particle.y, size, size);
      }
      if (moving || pointer.active) frame = requestAnimationFrame(paint);
    }

    function start() {
      if (!frame && visible && !document.hidden) {
        previousTime = 0;
        frame = requestAnimationFrame(paint);
      }
    }

    function resize() {
      if (disposed) return;
      width = root!.clientWidth;
      height = root!.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(1.5, window.devicePixelRatio);
      canvas!.width = Math.round(width * ratio);
      canvas!.height = Math.round(height * ratio);
      context!.setTransform(ratio, 0, 0, ratio, 0, 0);
      const source = document.createElement('canvas');
      source.width = Math.round(width);
      source.height = Math.round(height);
      const sourceContext = source.getContext('2d');
      if (!sourceContext) return;
      sourceContext.font = `900 ${width * .215}px Arial, sans-serif`;
      sourceContext.textAlign = 'center';
      sourceContext.textBaseline = 'middle';
      sourceContext.fillText('UNIQUE', width / 2, height / 2, width * .98);
      const pixels = sourceContext.getImageData(0, 0, source.width, source.height).data;
      particles = [];
      const gap = width > 600 ? 5 : 3;
      for (let y = 0; y < source.height; y += gap) {
        for (let x = 0; x < source.width; x += gap) {
          if (pixels[(y * source.width + x) * 4 + 3] < 128) continue;
          const index = particles.length;
          particles.push({ homeX: x, homeY: y, x: x + Math.sin(index * 5.3) * width * .3, y: y + Math.cos(index * 2.7) * height, vx: 0, vy: 0 });
        }
      }
      root!.dataset.particlesReady = 'true';
      start();
    }

    function move(event: PointerEvent) {
      const bounds = root!.getBoundingClientRect();
      pointer.x = event.clientX - bounds.left;
      pointer.y = event.clientY - bounds.top;
      pointer.active = true;
      start();
    }

    function leave() { pointer.active = false; start(); }
    function visibility() {
      if (document.hidden) { cancelAnimationFrame(frame); frame = 0; }
      else start();
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else { cancelAnimationFrame(frame); frame = 0; }
    }, { threshold: .1 });
    const sizes = new ResizeObserver(resize);
    observer.observe(root);
    sizes.observe(root);
    root.addEventListener('pointermove', move, { passive: true });
    root.addEventListener('pointerleave', leave);
    document.addEventListener('visibilitychange', visibility);
    void document.fonts.ready.then(resize);
    return () => {
      disposed = true;
      observer.disconnect();
      sizes.disconnect();
      cancelAnimationFrame(frame);
      root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerleave', leave);
      document.removeEventListener('visibilitychange', visibility);
      delete root.dataset.particlesReady;
    };
  }, [reducedMotion]);

  return <div className="footer-word particle-wordmark" ref={ref} dir="ltr" aria-hidden="true"><span className="particle-fallback">UNIQUE</span><canvas ref={canvasRef} /></div>;
}
