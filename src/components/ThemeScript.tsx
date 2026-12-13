'use client';

import { useRef } from 'react';
import { useServerInsertedHTML } from 'next/navigation';

const themeScript = `try{document.documentElement.dataset.theme=localStorage.getItem('unique-theme')==='dark'?'dark':'light'}catch{}`;

export function ThemeScript() {
  const inserted = useRef(false);

  useServerInsertedHTML(() => {
    if (inserted.current) return null;
    inserted.current = true;
    return <script dangerouslySetInnerHTML={{ __html: themeScript }} />;
  });

  return null;
}
