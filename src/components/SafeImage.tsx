import { Package } from 'lucide-react';
import React, { useState } from 'react';
import { getSafeMediaUrl } from '../utils/format';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({ src, alt, className = '' }) => {
  const [failed, setFailed] = useState(false);
  const safeSrc = getSafeMediaUrl(src || '');

  if (!safeSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F7F8FA] dark:bg-[#16263A] text-[#6B7280] dark:text-[#94A3B8] p-4 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Package className="w-8 h-8 text-[#F7941D]/70 mb-1.5" strokeWidth={1.6} />
        <span className="text-xs text-center font-medium line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
