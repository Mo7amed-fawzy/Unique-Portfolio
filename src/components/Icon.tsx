interface IconProps {
  name?:
    | 'arrow'
    | 'down'
    | 'star'
    | 'close'
    | 'menu'
    | 'check'
    | 'play'
    | 'pause'
    | 'sun'
    | 'moon'
    | 'diamond'
    | 'layers';
  className?: string;
}

export function Icon({ name = 'arrow', className = '' }: IconProps) {
  const paths = {
    arrow: <path d="M18 6H6m0 0v12M6 6l12 12" />,
    down: <path d="M12 4v16m-6-6 6 6 6-6" />,
    star: (
      <path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z" />
    ),
    close: <path d="m6 6 12 12M6 18 18 6" />,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    check: <path d="m5 12 4 4L19 6" />,
    play: <path d="m8 4 12 8-12 8V4Z" />,
    pause: <path d="M8 5v14M16 5v14" />,
    sun: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
      </>
    ),
    moon: <path d="M20.5 13.5A8.8 8.8 0 0 1 10.5 3a9 9 0 1 0 10 10.5Z" />,
    diamond: (
      <>
        <path d="m12 2 10 10-10 10L2 12 12 2Z" />
        <path d="m8 8 4 4 4-4m-4 4v5" />
      </>
    ),
    layers: (
      <>
        <path d="m12 3 10 6-10 6L2 9l10-6Z" />
        <path d="m2 14 10 6 10-6M2 19l10 6 10-6" />
      </>
    ),
  };
  return (
    <svg
      className={`icon ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
