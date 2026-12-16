import { ViewTransition } from 'react';
import type { ReactNode } from 'react';

interface PageTransitionProps {
  children: ReactNode;
}

const navigationClasses = {
  'project-open': 'project-forward',
  'project-return': 'project-back',
  default: 'none',
};

export function PageTransition({ children }: PageTransitionProps) {
  return (
    <ViewTransition enter={navigationClasses} exit={navigationClasses} default="none">
      {children}
    </ViewTransition>
  );
}
