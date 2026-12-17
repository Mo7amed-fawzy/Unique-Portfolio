'use client';

import { useRef } from 'react';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { prepareProjectEntry } from './project-entry';

interface ProjectLinkProps {
  href: string;
  className: string;
  'aria-label': string;
  children: ReactNode;
}

export function ProjectLink({ children, ...props }: ProjectLinkProps) {
  const linkRef = useRef<HTMLAnchorElement>(null);

  function prepareEntry() {
    const visual = linkRef.current?.querySelector('[data-project-visual]');
    if (!visual) return;
    const image = visual.querySelector('img');
    const name = visual.getAttribute('data-project-entry-name');
    if (image && name) {
      prepareProjectEntry({ href: props.href, name, src: image.currentSrc || image.src, width: image.naturalWidth || image.width, height: image.naturalHeight || image.height, background: getComputedStyle(visual).backgroundColor });
    }
    const rect = visual.getBoundingClientRect();
    const left = Math.max(0, rect.left);
    const top = Math.max(0, rect.top);
    const width = Math.max(1, Math.min(window.innerWidth, rect.right) - left);
    const height = Math.max(1, Math.min(window.innerHeight, rect.bottom) - top);
    const values = {
      '--project-card-left': left,
      '--project-card-top': top,
      '--project-card-width': width,
      '--project-card-height': height,
      '--project-origin-x': left + width / 2,
      '--project-origin-y': top + height / 2,
    };
    for (const [name, value] of Object.entries(values)) {
      document.documentElement.style.setProperty(name, `${value}px`);
    }
  }

  return <Link {...props} ref={linkRef} transitionTypes={['project-open']} onNavigate={prepareEntry}>{children}</Link>;
}
