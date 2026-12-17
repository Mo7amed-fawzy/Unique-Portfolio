interface AtomEmblemProps {
  caption: string;
}

export function AtomEmblem({ caption }: AtomEmblemProps) {
  return (
    <div className="journey-emblem" data-motion-scene aria-hidden="true">
      <div className="atom">
        <div className="atom-nucleus">
          <span className="atom-aura" />
          <span className="atom-core">
            <img src="/assets/symbol.webp" alt="" width="244" height="203" />
          </span>
        </div>
        {[1, 2, 3].map((orbit) => (
          <div className={`atom-plane atom-plane-${orbit}`} key={orbit}>
            <span className="atom-track" />
            <span className="atom-electron-path"><span className="atom-electron" /></span>
          </div>
        ))}
      </div>
      <span className="emblem-caption" dir="ltr">{caption}</span>
    </div>
  );
}
