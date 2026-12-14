import React, { useState } from 'react';
import { Layers } from 'lucide-react';
import { sanitizeImageUrl } from '../types/portfolio';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackIcon?: React.ReactNode;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  fallbackIcon,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const safeSrc = sanitizeImageUrl(src || '');

  if (!safeSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative overflow-hidden bg-gradient-to-br from-[#0A1128] via-[#0F1B3D] to-[#081226] flex flex-col items-center justify-center p-6 text-center select-none ${className}`}
      >
        <div
          className="absolute inset-0 opacity-25 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 25% 25%, rgba(37, 99, 235, 0.35), transparent 55%), radial-gradient(circle at 80% 75%, rgba(6, 182, 212, 0.25), transparent 50%)',
          }}
        />
        <div className="relative z-10 flex flex-col items-center gap-2.5 text-slate-300">
          <div className="w-10 h-10 rounded-xl border border-blue-500/30 bg-blue-950/50 flex items-center justify-center text-cyan-300">
            {fallbackIcon || <Layers className="w-5 h-5" />}
          </div>
          {fallbackTitle ? (
            <span className="text-xs font-medium tracking-wide text-slate-300 max-w-[180px] truncate">
              {fallbackTitle}
            </span>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
