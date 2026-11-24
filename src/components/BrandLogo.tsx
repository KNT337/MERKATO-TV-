import React from 'react';

interface BrandLogoProps {
  logoDataUrl?: string;
  variant?: 'light' | 'dark';
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  logoDataUrl,
  variant = 'light',
  compact = false,
}) => {
  if (logoDataUrl) {
    return (
      <div className="flex items-center gap-2.5 shrink-0">
        <img
          src={logoDataUrl}
          alt="Merkato TV Shopping | መርካቶ ቲቪ ገበያ"
          className={compact ? 'h-9 w-auto object-contain' : 'h-11 w-auto object-contain'}
        />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5 shrink-0 select-none">
      <svg
        width={compact ? 36 : 42}
        height={compact ? 36 : 42}
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="2" y="6" width="40" height="30" rx="7" fill="#F7941D" />
        <rect x="6" y="10" width="32" height="22" rx="4" fill="#172D45" />
        <polygon points="19,16 19,26 28,21" fill="#F7941D" />
        <rect
          x="14"
          y="38"
          width="16"
          height="2.5"
          rx="1.25"
          className={variant === 'dark' ? 'fill-white' : 'fill-[#172D45] dark:fill-white'}
        />
      </svg>
      <div className="flex flex-col leading-tight">
        <span
          className={`font-bold tracking-tight whitespace-nowrap ${
            compact ? 'text-sm' : 'text-base'
          } ${variant === 'dark' ? 'text-white' : 'text-[#172D45] dark:text-white'}`}
        >
          መርካቶ ቲቪ ገበያ
        </span>
        <span
          className={`font-semibold tracking-tight whitespace-nowrap ${
            compact ? 'text-[11px]' : 'text-xs'
          } text-[#F7941D]`}
        >
          Merkato TV Shopping
        </span>
      </div>
    </div>
  );
};
