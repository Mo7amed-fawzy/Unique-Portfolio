'use client';

import { useEffect, useState, ViewTransition } from 'react';
import { clearProjectEntry, getProjectEntry } from './project-entry';

interface ProjectEntryProps {
  href: string;
}

export function ProjectEntry({ href }: ProjectEntryProps) {
  const [entry, setEntry] = useState(() => getProjectEntry(href));

  useEffect(() => {
    if (!entry) return;
    const timer = window.setTimeout(() => {
      clearProjectEntry(entry);
      setEntry(null);
    }, 720);
    return () => {
      window.clearTimeout(timer);
      clearProjectEntry(entry);
    };
  }, [entry]);

  if (!entry) return null;

  return (
    <ViewTransition name={entry.name} share={{ 'project-open': 'project-card-dive', default: 'none' }} default="none">
      <div className="project-entry-overlay" style={{ background: entry.background }} aria-hidden="true">
        <img src={entry.src} width={entry.width} height={entry.height} alt="" />
      </div>
    </ViewTransition>
  );
}
