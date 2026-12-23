import React, { useState } from 'react';
import { BookOpen, GraduationCap, Compass } from 'lucide-react';

interface BrandAssetProps {
  file: string;
  alt: string;
  className?: string;
  fallbackType?: 'logo' | 'teacher' | 'hero' | 'banner';
  accentColor?: string;
}

export function assetUrl(file: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}assets/${file}`;
}

export const BrandAsset: React.FC<BrandAssetProps> = ({
  file,
  alt,
  className = '',
  fallbackType = 'teacher',
  accentColor = '#2E9CA6',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    if (fallbackType === 'logo') {
      return (
        <span
          className={`inline-flex items-center justify-center rounded-xl bg-[#2E9CA6] px-2.5 py-1 font-display text-lg font-extrabold tracking-tight text-white ${className}`}
          aria-label={alt}
        >
          BF
        </span>
      );
    }
    if (fallbackType === 'banner') {
      return (
        <div
          className={`flex items-center justify-center ${className}`}
          style={{
            background: `linear-gradient(135deg, ${accentColor} 0%, #1F2A38 100%)`,
          }}
          aria-label={alt}
        >
          <Compass className="h-10 w-10 text-white/40" />
        </div>
      );
    }
    return (
      <div
        className={`flex items-center justify-center rounded-full bg-[#BFE6E8] text-[#1F2A38] ${className}`}
        aria-label={alt}
      >
        {fallbackType === 'hero' ? (
          <GraduationCap className="h-12 w-12 text-[#2E9CA6]" />
        ) : (
          <BookOpen className="h-8 w-8 text-[#2E9CA6]" />
        )}
      </div>
    );
  }

  return (
    <img
      src={assetUrl(file)}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      draggable={false}
    />
  );
};

