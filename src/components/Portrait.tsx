import { useState, useEffect } from 'react';

interface PortraitProps {
  src: string;
  alt: string;
  name: string;
  className?: string;
}

export function Portrait({ src, alt, name, className = '' }: PortraitProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-surface-muted text-warm-gray select-none ${className}`}
      >
        <span className="font-headline text-display-lg text-charcoal/80 tracking-tight">
          {initials}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover object-top ${className}`}
    />
  );
}
