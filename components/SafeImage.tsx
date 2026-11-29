'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Gamepad2 } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  priority?: boolean;
  ariaHidden?: boolean;
}

export default function SafeImage({
  src,
  alt,
  className = '',
  fill = true,
  width,
  height,
  sizes = '(max-width: 768px) 100vw, 50vw',
  priority = false,
  ariaHidden = false,
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        aria-hidden={ariaHidden}
        className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-navy-surface via-ground to-burgundy p-4 text-center ${className}`}
      >
        <Gamepad2 className="h-8 w-8 text-sky-blue/70" aria-hidden="true" />
        {!ariaHidden && alt ? (
          <span className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant/80 max-w-xs">
            {alt}
          </span>
        ) : null}
      </div>
    );
  }

  if (fill) {
    return (
      <Image
        src={src}
        alt={ariaHidden ? '' : alt}
        fill
        sizes={sizes}
        priority={priority}
        referrerPolicy="no-referrer"
        aria-hidden={ariaHidden}
        onError={() => setHasError(true)}
        className={className}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={ariaHidden ? '' : alt}
      width={width ?? 320}
      height={height ?? 80}
      priority={priority}
      referrerPolicy="no-referrer"
      aria-hidden={ariaHidden}
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
