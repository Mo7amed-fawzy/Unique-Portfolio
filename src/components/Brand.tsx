'use client';

import { useId } from 'react';

interface BrandProps {
  className?: string;
}

export function Brand({ className = '' }: BrandProps) {
  const maskId = useId();

  return (
    <span className={`brand ${className}`} data-motion-scene>
      <svg className="brand-symbol" viewBox="0 0 618 513" width="48" height="40" aria-hidden="true" focusable="false">
        <defs>
          <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="618" height="513">
            <g fill="none" stroke="white" strokeWidth="142" strokeLinecap="round" strokeLinejoin="round">
              <path className="brand-symbol-ink brand-symbol-ink-main" d="M55 168V45H130L309 223L490 45H562V191L309 448" pathLength="1" strokeDasharray="1 1" />
              <path className="brand-symbol-ink brand-symbol-ink-tail" d="M55 168V195L194 334L248 320" pathLength="1" strokeDasharray="1 1" />
            </g>
          </mask>
        </defs>
        <image href="/assets/symbol.webp" width="618" height="513" mask={`url(#${maskId})`} />
      </svg>
      <img
        className="brand-wordmark"
        src="/assets/wordmark.webp"
        alt="UNIQUE — Create & Design"
        width="124"
        height="36"
      />
    </span>
  );
}
