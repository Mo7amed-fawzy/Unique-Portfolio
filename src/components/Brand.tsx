interface BrandProps {
  className?: string;
}

export function Brand({ className = '' }: BrandProps) {
  return (
    <span className={`brand ${className}`}>
      <img
        className="brand-symbol"
        src="/assets/symbol.webp"
        alt=""
        width="48"
        height="40"
      />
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
