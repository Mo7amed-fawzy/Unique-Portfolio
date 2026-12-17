export interface ProjectEntryData {
  href: string;
  name: string;
  src: string;
  width: number;
  height: number;
  background: string;
}

let preparedEntry: ProjectEntryData | null = null;

export function prepareProjectEntry(entry: ProjectEntryData) {
  preparedEntry = entry;
}

export function getProjectEntry(href: string): ProjectEntryData | null {
  if (typeof window === 'undefined' || !document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  return preparedEntry?.href === href ? preparedEntry : null;
}

export function clearProjectEntry(entry: ProjectEntryData) {
  if (preparedEntry === entry) preparedEntry = null;
}
